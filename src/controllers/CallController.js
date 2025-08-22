/**
 * @file CallController - Handles all call-related API endpoints
 * Location: src/controllers/CallController.js
 */
const { BaseController } = require("../../core");
const CallService = require("../../core/services/CallService");

class CallController extends BaseController {
    /**
     * Start a new call (single or group)
     */
    start = async (req, res) => {
        const { calleeId, type, isGroupCall } = req.body;
        const result = await CallService.startCall({
            callerId: req.user.userId,
            calleeId, // if group call, this is groupId
            type,
            isGroupCall
        });
        return res.success("Call started", result);
    };

    /**
     * Accept a single call
     */
    accept = async (req, res) => {
        await CallService.acceptCall({
            callId: req.body.callId,
            userId: req.user.userId
        });
        return res.success("Call accepted");
    };

    /**
     * Reject a call (single or group)
     */
    reject = async (req, res) => {
        await CallService.endCall({
            callId: req.body.callId,
            userId: req.user.userId
        });
        return res.success("Call rejected");
    };

    /**
     * End a call
     */
    end = async (req, res) => {
        await CallService.endCall({
            callId: req.body.callId,
            userId: req.user.userId
        });
        return res.success("Call ended");
    };

    /**
     * Mute/Unmute audio
     */
    toggleMute = async (req, res) => {
        await CallService.toggleMute({
            callId: req.body.callId,
            userId: req.user.userId,
            mute: req.body.mute
        });
        return res.success(`Audio ${req.body.mute ? "muted" : "unmuted"}`);
    };

    /**
     * Turn video on/off
     */
    toggleVideo = async (req, res) => {
        await CallService.toggleVideo({
            callId: req.body.callId,
            userId: req.user.userId,
            on: req.body.on
        });
        return res.success(`Video ${req.body.on ? "on" : "off"}`);
    };

    /**
     * Start/stop screen sharing
     */
    toggleScreenShare = async (req, res) => {
        await CallService.toggleScreenShare({
            callId: req.body.callId,
            userId: req.user.userId,
            start: req.body.start
        });
        return res.success(`Screen share ${req.body.start ? "started" : "stopped"}`);
    };

    /**
     * Start recording a call
     */
    startRecording = async (req, res) => {
        const { callId, filePath, fileType, fileSize } = req.body;
        const result = await CallService.startRecording({
            callId,
            userId: req.user.userId,
            filePath,
            fileType,
            fileSize
        });
        return res.success("Recording started", result);
    };

    /**
     * Stop recording a call
     */
    stopRecording = async (req, res) => {
        const { callId, recordingId } = req.body;
        await CallService.stopRecording({
            callId,
            recordingId,
            userId: req.user.userId
        });
        return res.success("Recording stopped");
    };

    /**
     * Join a group call directly (after invite acceptance)
     */
    joinCall = async (req, res) => {
        await CallService.addParticipant({
            callId: req.body.callId,
            userId: req.user.userId
        });
        return res.success("Joined call");
    };

    /**
     * Leave a group call
     */
    leaveCall = async (req, res) => {
        await CallService.removeParticipant({
            callId: req.body.callId,
            userId: req.user.userId
        });
        return res.success("Left call");
    };

    /**
     * Accept a group call invite
     */
    acceptInvite = async (req, res) => {
        await CallService.acceptGroupCall({
            callId: req.body.callId,
            userId: req.user.userId
        });
        return res.success("Joined group call");
    };

    /**
     * Reject a group call invite
     */
    rejectInvite = async (req, res) => {
        await CallService.rejectGroupCall({
            callId: req.body.callId,
            userId: req.user.userId
        });
        return res.success("Rejected group call invite");
    };

    createTransport = async (req, res) => {
        const { callId, direction } = req.body;
        const result = await CallService.createTransport({
            callId,
            direction,
            userId: req.user.userId
        });
        return res.success("Transport created", result);
    };

    connectTransport = async (req, res) => {
        const { callId, transportId, dtlsParameters } = req.body;
        const result = await CallService.connectTransport({
            callId,
            transportId,
            dtlsParameters
        });
        return res.success("Transport connected", result);
    };

    produce = async (req, res) => {
        const { callId, transportId, kind, rtpParameters } = req.body;
        const result = await CallService.produce({
            callId,
            transportId,
            kind,
            rtpParameters,
            userId: req.user.userId
        });
        return res.success("Producer created", result);
    };

    consume = async (req, res) => {
        const { callId, transportId, producerId, rtpCapabilities } = req.body;
        const result = await CallService.consume({
            callId,
            transportId,
            producerId,
            rtpCapabilities
        });
        return res.success("Consumer created", result);
    };

    /**
 * POST /calls/:callId/recording/start
 */
    async startRecording(req, res) {
        try {
            const { callId } = req.params;
            const { kind = "video" } = req.body;
            const userId = req.user.userId;

            const result = await CallService.startCallRecording({ callId, userId, kind });
            res.json({ success: true, ...result });
        } catch (err) {
            Logger.error("[CallController] startRecording error:", err);
            res.status(400).json({ success: false, message: err.message });
        }
    }

    /**
     * POST /calls/:callId/recording/stop
     */
    async stopRecording(req, res) {
        try {
            const { callId } = req.params;
            const userId = req.user.userId;

            await CallService.stopCallRecording({ callId, userId });
            res.json({ success: true });
        } catch (err) {
            Logger.error("[CallController] stopRecording error:", err);
            res.status(400).json({ success: false, message: err.message });
        }
    }


}

module.exports = new CallController();
