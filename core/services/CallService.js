/**
 * @file CallService - Handles business logic for calls
 * Location: core/services/CallService.js
 */
const BaseRTCService = require("../base/BaseRTCService");
const CallsModel = require("../../src/models/CallsModel");
const CallParticipantsModel = require("../../src/models/CallParticipantsModel");
const CallEventsModel = require("../../src/models/CallEventsModel");
const CallNotificationsModel = require("../../src/models/CallNotificationsModel");
const RedisService = require("../cache/RedisService");
const CallGateway = require("./CallGateway");
const RabbitMQService = require("./RabbitMQService");
const { CallEventBus } = require("../../bootstrap/call.consumer");
const config = require("../../config/config");
const Logger = require("../app/Logger");
const MediaServer = require("../../bootstrap/media.server");

const { CallRecordingsModel, GroupMembersModel, CallGroupInvitesModel } = require("../../src/models");
const FFmpegRecorder = require("../media/FFmpegRecorder");

class CallService extends BaseRTCService {
    constructor() {
        super();
        this.callsModel = new CallsModel();
        this.participantsModel = new CallParticipantsModel();
        this.eventsModel = new CallEventsModel();
        this.notificationsModel = new CallNotificationsModel();
        this.recordingsModel = new CallRecordingsModel();
        this.groupMembersModel = new GroupMembersModel();
        this.groupInvitesModel = new CallGroupInvitesModel();
        this.useRabbit = String(config.rabbitmq?.use_rabbit).toLowerCase() === "true";
        /** 
         * Map to store active invite timeouts
         * Structure: this.inviteTimeouts[`${callId}:${userId}`] = timeoutId
         */
        this.inviteTimeouts = {};
    }

    async emitCallEvent(message) {
        if (this.useRabbit) {
            await RabbitMQService.sendMessage("calls", message);
        } else {
            CallEventBus.emit("callEvent", message);
        }
    }

    /**
    * End a call
    */
    /**
 * End a call
 */
    async endCall({ callId, userId }) {
        const callData = await this.callsModel.fetchData({ callId }, true);
        if (!callData?.[0]) {
            throw new Error("Call not found");
        }

        const startedAt = new Date(callData[0].startedAt);
        const duration = Math.floor((Date.now() - startedAt.getTime()) / 1000);

        // Update DB
        await this.callsModel.updateData({
            payload: { status: "ended", endedAt: new Date(), duration },
            condition: "callId = ?",
            params: [callId]
        });

        // Remove active call cache
        await RedisService.delete(`activeCall:${callId}`);

        // 🎯 Unified SFU + recording cleanup
        try {
            await global.MediaServer._cleanupCallResources(callId);
            await RedisService.delete(`callRouter:${callId}`);
            Logger.log(`[CallService] Media resources cleaned for call ${callId}`);
        } catch (err) {
            Logger.error(`[CallService] Failed to cleanup media resources for call ${callId}: ${err.message}`);
        }

        // Notify all participants
        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, "call:ended", {
            callId,
            endedBy: userId,
            duration
        });

        await this.emitCallEvent({
            model: "calls",
            action: "call:ended",
            payload: { callId, endedBy: userId, duration, participants }
        });

        Logger.log(`[CallService] Call ended: ${callId}`);
    }



    /**
     * Start a call (single or group)
     */
    async startCall({ callerId, calleeId, type, isGroupCall = 0 }) {
        const callId = this.generateCallId();

        //Create a new Mediasoup Router for this call
        let router;
        try {
            router = await global.MediaServer.createRouter({
                mediaCodecs: config.calls.mediaCodecs
            });
            Logger.log(`[CallService] Mediasoup router created for call ${callId} (id: ${router.id})`);

            // Store router reference
            global.MediaServer.activeRouters.set(callId, router);

            // Let signaling gateway know to prepare this room
            await RedisService.set(`callRouter:${callId}`, { routerId: router.id }, 3600);

            // Optional: Tell caller to join SFU room now
            await CallGateway.dispatchCallEvent([callerId], "media:joinRoom", {
                callId,
                routerRtpCapabilities: router.rtpCapabilities
            });
        } catch (err) {
            Logger.error(`[CallService] Failed to create mediasoup router for call ${callId}:`, err);
            throw new Error("Failed to start call media session");
        }

        // Save initial call data
        await this.callsModel.insertData({
            callId,
            callerId,
            calleeId: isGroupCall ? null : calleeId,
            type,
            isGroupCall,
            status: "ringing"
        });

        // Track in Redis
        await RedisService.set(`activeCall:${callId}`, { callerId, calleeId, type, isGroupCall }, 3600);

        if (isGroupCall) {
            const members = await this.getGroupMembers(calleeId);
            const recipients = members.filter(m => m.userId !== callerId).map(m => m.userId);

            await CallGateway.dispatchCallEvent(recipients, "call:invite", {
                callId,
                from: callerId,
                type,
                isGroupCall: 1,
                groupId: calleeId
            });

            this._emitCallEvent({
                model: "calls",
                action: "call:invite",
                payload: { callId, from: callerId, groupId: calleeId, type, participants: recipients }
            });
        } else {
            await CallGateway.dispatchCallEvent([calleeId], "call:incoming", {
                callId,
                from: callerId,
                type
            });

            this._emitCallEvent({
                model: "calls",
                action: "call:incoming",
                payload: { callId, from: callerId, to: calleeId, type, participants: [callerId, calleeId] }
            });
        }

        Logger.log(`[CallService] Call started: ${callId} (group: ${isGroupCall})`);
        return { callId, routerId: router.id };
    }


    _scheduleInviteTimeout(callId, userId) {
        const timeoutMs = (config.calls?.inviteTimeout || 30) * 1000;
        const key = `${callId}:${userId}`;

        // Ensure no duplicate timeout
        if (this.inviteTimeouts[key]) {
            clearTimeout(this.inviteTimeouts[key]);
        }

        this.inviteTimeouts[key] = setTimeout(async () => {
            try {
                const invite = await this.groupInvitesModel.fetchData({ callId, userId }, false);

                if (invite && invite.status === "pending") {
                    Logger.log(`[CallService] Auto-rejecting invite for user ${userId} in call ${callId}`);
                    await this.rejectGroupCall({ callId, userId, auto: true });
                }
            } catch (err) {
                Logger.error(`[CallService] Error in invite timeout for ${callId}:${userId} - ${err.message}`);
            } finally {
                delete this.inviteTimeouts[key];
            }
        }, timeoutMs);
    }



    /**
     * Accept group call invite
     */
    async acceptGroupCall({ callId, userId }) {
        const key = `${callId}:${userId}`;
        if (this.inviteTimeouts[key]) {
            clearTimeout(this.inviteTimeouts[key]);
            delete this.inviteTimeouts[key];
        }

        await this.groupInvitesModel.updateData({
            payload: { status: "accepted", respondedAt: new Date() },
            condition: "callId = ? AND userId = ?",
            params: [callId, userId]
        });

        await this.participantsModel.insertData({ callId, userId, joinedAt: new Date() });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, "invite:accepted", { callId, userId });

        this._emitCallEvent({
            model: "calls",
            action: "invite:accepted",
            payload: { callId, userId, participants }
        });

        await this._checkAndStartGroupCall(callId);
    }

    async rejectGroupCall({ callId, userId, auto = false }) {
        const key = `${callId}:${userId}`;
        if (this.inviteTimeouts[key]) {
            clearTimeout(this.inviteTimeouts[key]);
            delete this.inviteTimeouts[key];
        }

        await this.groupInvitesModel.updateData({
            payload: { status: "rejected", respondedAt: new Date(), autoRejected: auto ? 1 : 0 },
            condition: "callId = ? AND userId = ?",
            params: [callId, userId]
        });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, "invite:rejected", { callId, userId, auto });

        this._emitCallEvent({
            model: "calls",
            action: "invite:rejected",
            payload: { callId, userId, participants, auto }
        });
    }

    async _checkAndStartGroupCall(callId) {
        const acceptedInvites = await this.groupInvitesModel.fetchData({ callId }, true);
        const acceptedCount = acceptedInvites.filter(i => i.status === "accepted").length;

        const minRequired = config.calls?.minParticipantsToStart || 2;

        if (acceptedCount >= minRequired) {
            await this.callsModel.updateData({
                payload: { status: "active", startedAt: new Date() },
                condition: "callId = ?",
                params: [callId]
            });

            const participants = await this.getCallParticipants(callId);

            await CallGateway.dispatchCallEvent(participants, "call:started", { callId, participants });

            this._emitCallEvent({
                model: "calls",
                action: "call:started",
                payload: { callId, participants }
            });

            Logger.log(`[CallService] Group call ${callId} started automatically when ${acceptedCount} participants accepted (minimum required: ${minRequired}).`);
        }
    }

    /**
     * Accept a call
     */
    async acceptCall({ callId, userId }) {
        // Add participant to call
        await this.participantsModel.insertData({
            callId,
            userId,
            joinedAt: new Date()
        });

        // Update call status if it's the first acceptance
        await this.callsModel.updateData({
            payload: { status: "active", acceptedAt: new Date() },
            condition: "callId = ? AND status != 'active'",
            params: [callId]
        });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, "call:accepted", {
            callId,
            acceptedBy: userId
        });

        const payload = {
            model: "calls",
            action: "call:accepted",
            payload: { callId, acceptedBy: userId, participants }
        };

        await this._emitCallEvent(payload);

        Logger.log(`[CallService] Call accepted: ${callId} by ${userId}`);
    }

    /**
     * Emit call event via RabbitMQ or fallback EventBus
     */
    _emitCallEvent = async (eventPayload) => {
        if (String(config.rabbitmq?.use_rabbit).toLowerCase() === "true") {
            RabbitMQService.sendMessage("calls", eventPayload);
        } else {
            CallEventBus.emit("callEvent", eventPayload);
        }
    }
    /**
      * Fetch group members (excluding initiator)
      */
    async getGroupMembers(groupId, excludeUserId) {
        const members = await this.groupMembersModel.fetchData({ groupId }, true);
        return members
            .map((m) => m.userId)
            .filter((id) => id !== excludeUserId);
    }
    /**
     * Toggle mute/unmute
     */
    async toggleMute({ callId, userId, mute }) {
        const eventType = mute ? "mute" : "unmute";

        await this.eventsModel.insertData({ callId, userId, eventType });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, `call:${eventType}`, { callId, userId });

        await this.emitCallEvent({
            model: "calls",
            action: `call:${eventType}`,
            payload: { callId, userId, participants }
        });

        Logger.log(`[CallService] User ${userId} ${eventType} in call ${callId}`);
    }

    /**
     * Toggle video on/off
     */
    async toggleVideo({ callId, userId, on }) {
        const eventType = on ? "video_on" : "video_off";

        await this.eventsModel.insertData({ callId, userId, eventType });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, `call:${eventType}`, { callId, userId });

        await this.emitCallEvent({
            model: "calls",
            action: `call:${eventType}`,
            payload: { callId, userId, participants }
        });

        Logger.log(`[CallService] User ${userId} ${eventType} in call ${callId}`);
    }

    /**
     * Start/stop screen share
     */
    async toggleScreenShare({ callId, userId, start }) {
        const eventType = start ? "screen_share_start" : "screen_share_stop";

        await this.eventsModel.insertData({ callId, userId, eventType });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, `call:${eventType}`, { callId, userId });

        await this.emitCallEvent({
            model: "calls",
            action: `call:${eventType}`,
            payload: { callId, userId, participants }
        });

        Logger.log(`[CallService] User ${userId} ${eventType} in call ${callId}`);
    }

    /**
    * Start recording a call
    */
    /**
  * Start call recording (manual trigger)
  */
    async startCallRecording({ callId, userId, kind = "video" }) {
        const router = global.MediaServer.activeRouters.get(callId);
        if (!router) {
            throw new Error("No active router found for this call");
        }

        // Get all producers for the call
        const callProducers = global.MediaServer.activeProducers.get(callId) || {};
        let targetProducer;

        // Find the first matching kind
        for (const uid in callProducers) {
            const prodList = callProducers[uid];
            const found = prodList.find(p => p.kind === kind);
            if (found) {
                targetProducer = found;
                break;
            }
        }

        if (!targetProducer) {
            throw new Error(`No ${kind} producer found to record`);
        }

        const filePath = `${config.calls.recordDir}/${callId}_${Date.now()}_${kind}.webm`;

        await global.MediaServer.startRecording(callId, targetProducer, kind, filePath);

        // Save in DB
        const recordingId = await this.recordingsModel.insertData({
            callId,
            filePath,
            fileType: kind,
            fileSize: 0
        });

        // Notify participants
        const participants = await this.getCallParticipants(callId);
        await CallGateway.dispatchCallEvent(
            participants,
            "call:recording_started",
            { callId, recordingId, startedBy: userId, kind, filePath }
        );

        // Publish to RabbitMQ / EventBus
        await RabbitMQService.sendMessage("calls", {
            model: "call_recordings",
            action: "call:recording_started",
            payload: { callId, recordingId, startedBy: userId, participants, fileType: kind }
        });

        Logger.log(`[CallService] Recording started for call ${callId} by ${userId} (${kind})`);

        return { recordingId, filePath };
    }

    /**
     * Stop call recording (manual trigger)
     */
    async stopCallRecording({ callId, userId }) {
        await global.MediaServer.stopRecording(callId);

        // Mark in DB
        await this.recordingsModel.updateData({
            payload: { stoppedAt: new Date() },
            condition: "callId = ? AND stoppedAt IS NULL",
            params: [callId]
        });

        // Notify participants
        const participants = await this.getCallParticipants(callId);
        await CallGateway.dispatchCallEvent(
            participants,
            "call:recording_stopped",
            { callId, stoppedBy: userId }
        );

        // Publish to RabbitMQ / EventBus
        await RabbitMQService.sendMessage("calls", {
            model: "call_recordings",
            action: "call:recording_stopped",
            payload: { callId, stoppedBy: userId, participants }
        });

        Logger.log(`[CallService] Recording stopped for call ${callId} by ${userId}`);
    }


    /**
   * Add participant to group call
   */
    async addParticipant({ callId, userId }) {
        await this.participantsModel.insertData({ callId, userId, joinedAt: new Date() });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, "call:participant_joined", { callId, userId });

        await RabbitMQService.sendMessage("calls", {
            model: "calls",
            action: "call:participant_joined",
            payload: { callId, userId, participants }
        });

        Logger.log(`[CallService] User ${userId} joined call ${callId}`);
    }

    /**
     * Remove participant from group call
     */
    async removeParticipant({ callId, userId }) {
        await this.participantsModel.deleteData({
            condition: "callId = ? AND userId = ?",
            params: [callId, userId]
        });

        const participants = await this.getCallParticipants(callId);

        await CallGateway.dispatchCallEvent(participants, "call:participant_left", { callId, userId });

        await RabbitMQService.sendMessage("calls", {
            model: "calls",
            action: "call:participant_left",
            payload: { callId, userId, participants }
        });

        Logger.log(`[CallService] User ${userId} left call ${callId}`);
    }

    /**
 * Create WebRTC transport for a call
 */
    async createTransport({ callId, direction, userId }) {
        const router = global.MediaServer.activeRouters.get(callId);
        if (!router) throw new Error(`No active router for call ${callId}`);

        const transport = await global.MediaServer.createWebRtcTransport(router, direction);

        // Store transport reference
        if (!global.MediaServer.activeTransports.has(callId)) {
            global.MediaServer.activeTransports.set(callId, new Map());
        }
        global.MediaServer.activeTransports.get(callId).set(transport.id, transport);

        Logger.log(`[CallService] Transport created for call ${callId} user ${userId} (${direction})`);

        return {
            transportId: transport.id,
            iceParameters: transport.iceParameters,
            iceCandidates: transport.iceCandidates,
            dtlsParameters: transport.dtlsParameters
        };
    }

    /**
     * Connect transport (DTLS)
     */
    async connectTransport({ callId, transportId, dtlsParameters }) {
        const transports = global.MediaServer.activeTransports.get(callId);
        if (!transports || !transports.has(transportId)) throw new Error("Transport not found");

        const transport = transports.get(transportId);
        await transport.connect({ dtlsParameters });

        Logger.log(`[CallService] Transport ${transportId} connected for call ${callId}`);
        return { connected: true };
    }

    /**
     * Produce media (send track to SFU)
     */
    async produce({ callId, transportId, kind, rtpParameters, userId }) {
        const transports = global.MediaServer.activeTransports.get(callId);
        if (!transports || !transports.has(transportId)) throw new Error("Transport not found");

        const transport = transports.get(transportId);
        const producer = await transport.produce({ kind, rtpParameters });

        if (!global.MediaServer.activeProducers.has(callId)) {
            global.MediaServer.activeProducers.set(callId, new Map());
        }
        global.MediaServer.activeProducers.get(callId).set(producer.id, producer);

        Logger.log(`[CallService] Producer ${producer.id} created for user ${userId} in call ${callId} (${kind})`);

        return { producerId: producer.id };
    }

    /**
     * Consume media (receive track from SFU)
     */
    async consume({ callId, transportId, producerId, rtpCapabilities }) {
        const router = global.MediaServer.activeRouters.get(callId);
        if (!router) throw new Error(`No active router for call ${callId}`);

        const producer = global.MediaServer.activeProducers.get(callId)?.get(producerId);
        if (!producer) throw new Error(`Producer ${producerId} not found`);

        if (!router.canConsume({ producerId, rtpCapabilities })) {
            throw new Error("Cannot consume this producer");
        }

        const transports = global.MediaServer.activeTransports.get(callId);
        if (!transports || !transports.has(transportId)) throw new Error("Transport not found");

        const transport = transports.get(transportId);
        const consumer = await transport.consume({
            producerId,
            rtpCapabilities,
            paused: false
        });

        if (!global.MediaServer.activeConsumers.has(callId)) {
            global.MediaServer.activeConsumers.set(callId, new Map());
        }
        global.MediaServer.activeConsumers.get(callId).set(consumer.id, consumer);

        Logger.log(`[CallService] Consumer ${consumer.id} created for call ${callId}`);

        return {
            consumerId: consumer.id,
            kind: consumer.kind,
            rtpParameters: consumer.rtpParameters,
            producerId
        };
    }



    /**
     * Get all participants in a call
     */
    async getCallParticipants(callId) {
        const participants = await this.participantsModel.fetchData({ callId }, true);
        return participants.map((p) => p.userId);
    }

}

module.exports = new CallService();
