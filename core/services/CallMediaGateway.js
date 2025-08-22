/**
 * @file CallMediaGateway.js
 * @description Handles WebSocket signaling for Mediasoup SFU
 */
const Logger = require("../app/Logger");
const CallService = require("../services/CallService");
const config = require('../../config/config');
const MediaServer = require("../../bootstrap/autoload");

module.exports = function (io) {
    io.on("connection", (socket) => {
        const {
            activeRouters,
            activeTransports,
            activeProducers,
            activeConsumers,
            createWebRtcTransport
        } = MediaServer || {};

        if (!MediaServer) {
            Logger.error("[MediaGateway] MediaServer not initialized");
            return;
        }

        Logger.log(`[MediaGateway] Client connected: ${socket.id}`);

        /**
         * Get Router RTP Capabilities
         */
        socket.on("media:getRouterRtpCapabilities", ({ callId }, cb) => {
            try {
                const router = activeRouters.get(callId);
                if (!router) return cb({ error: "Router not found" });

                cb({ rtpCapabilities: router.rtpCapabilities });
            } catch (err) {
                Logger.error("[MediaGateway] getRouterRtpCapabilities failed", err);
                cb({ error: err.message });
            }
        });

        /**
         * Join Media Room
         */
        socket.on("media:joinRoom", ({ callId }) => {
            socket.join(callId);
            Logger.log(`[MediaGateway] ${socket.id} joined media room for call ${callId}`);
        });

        /**
         * Create WebRTC Transport
         */
        socket.on("media:createTransport", async ({ callId, direction }, cb) => {
            try {
                const router = activeRouters.get(callId);
                if (!router) return cb({ error: "Router not found" });

                const transport = await createWebRtcTransport(router);

                if (!activeTransports.has(callId)) activeTransports.set(callId, new Map());
                if (!activeTransports.get(callId).has(socket.id)) activeTransports.get(callId).set(socket.id, {});
                activeTransports.get(callId).get(socket.id)[direction] = transport;

                cb({
                    id: transport.id,
                    iceParameters: transport.iceParameters,
                    iceCandidates: transport.iceCandidates,
                    dtlsParameters: transport.dtlsParameters
                });
            } catch (err) {
                Logger.error("[MediaGateway] Failed to create transport", err);
                cb({ error: err.message });
            }
        });

        /**
         * Connect Transport
         */
        socket.on("media:connectTransport", async ({ callId, direction, dtlsParameters }, cb) => {
            try {
                const transport = activeTransports.get(callId)?.get(socket.id)?.[direction];
                if (!transport) return cb({ error: "Transport not found" });

                await transport.connect({ dtlsParameters });
                cb({ connected: true });
            } catch (err) {
                Logger.error("[MediaGateway] Failed to connect transport", err);
                cb({ error: err.message });
            }
        });

        /**
         * Produce (send media track)
         */
        socket.on("media:produce", async ({ callId, kind, rtpParameters }, cb) => {
            try {
                const transport = activeTransports.get(callId)?.get(socket.id)?.send;
                if (!transport) return cb({ error: "Send transport not found" });

                const producer = await transport.produce({ kind, rtpParameters });

                if (!activeProducers.has(callId)) activeProducers.set(callId, new Map());
                const userProducers = activeProducers.get(callId);
                if (!userProducers.has(socket.user.userId)) userProducers.set(socket.user.userId, []);
                userProducers.get(socket.user.userId).push(producer);

                cb({ producerId: producer.id });
            } catch (err) {
                Logger.error("[MediaGateway] Failed to produce", err);
                cb({ error: err.message });
            }
        });

        /**
         * Consume (receive media track)
         */
        socket.on("media:consume", async ({ callId, producerId, rtpCapabilities }, cb) => {
            try {
                const router = activeRouters.get(callId);
                if (!router) return cb({ error: "Router not found" });

                if (!router.canConsume({ producerId, rtpCapabilities })) {
                    return cb({ error: "Cannot consume" });
                }

                const transport = activeTransports.get(callId)?.get(socket.id)?.recv;
                if (!transport) return cb({ error: "Receive transport not found" });

                const consumer = await transport.consume({
                    producerId,
                    rtpCapabilities,
                    paused: false
                });

                if (!activeConsumers.has(callId)) activeConsumers.set(callId, new Map());
                if (!activeConsumers.get(callId).has(socket.id)) activeConsumers.get(callId).set(socket.id, []);
                activeConsumers.get(callId).get(socket.id).push(consumer);

                cb({
                    id: consumer.id,
                    producerId,
                    kind: consumer.kind,
                    rtpParameters: consumer.rtpParameters
                });
            } catch (err) {
                Logger.error("[MediaGateway] Failed to consume", err);
                cb({ error: err.message });
            }
        });

        /**
         * Start Manual Recording
         */
        socket.on("call:recording_start", async ({ callId, kind }) => {
            try {
                await CallService.startCallRecording({
                    callId,
                    userId: socket.user.userId,
                    kind
                });
            } catch (err) {
                Logger.error("[MediaGateway] Failed to start recording", err);
                socket.emit("error", { message: err.message });
            }
        });

        /**
         * Stop Manual Recording
         */
        socket.on("call:recording_stop", async ({ callId }) => {
            try {
                await CallService.stopCallRecording({
                    callId,
                    userId: socket.user.userId
                });
            } catch (err) {
                Logger.error("[MediaGateway] Failed to stop recording", err);
                socket.emit("error", { message: err.message });
            }
        });

        /**
         * Leave Call
         */
        socket.on("media:leave", ({ callId }) => {
            if (activeTransports.has(callId)) activeTransports.get(callId).delete(socket.id);
            if (activeProducers.has(callId)) activeProducers.get(callId).delete(socket.user.userId);
            if (activeConsumers.has(callId)) activeConsumers.get(callId).delete(socket.id);

            Logger.log(`[MediaGateway] ${socket.id} left call ${callId}`);
        });

        /**
         * Disconnect Cleanup
         */
        socket.on("disconnect", () => {
            activeTransports.forEach((map) => map.delete(socket.id));
            activeConsumers.forEach((map) => map.delete(socket.id));
            activeProducers.forEach((map) => map.delete(socket.user?.userId));
            Logger.log(`[MediaGateway] Client disconnected: ${socket.id}`);
        });
    });
};
