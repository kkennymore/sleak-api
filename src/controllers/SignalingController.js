/**
 * @file WebSocket RTC controller
 * @folder src/controllers/
 */
const { BaseController } = require('../../core');
const SignalingService = require('../../core/services/SignalingService');
const RabbitMQService = require('../../core/services/RabbitMQService');
const Logger = require('../../core/app/Logger');

class SignalingController extends BaseController {
    constructor() {
        super();
        this.service = new SignalingService(global.mysql);
    }

    async handleConnection(socket, req) {
        const user = req.user;
        if (!user || !user.userId) {
            Logger.warn(`[Signaling] Unauthorized socket connection attempt.`);
            socket.disconnect(true);
            return;
        }

        await this.service.registerUser(user.userId, socket.id);
        Logger.log(`[Signaling] User ${user.userId} connected with socket ${socket.id}`);

        // Join the signaling room for userId (for private messages)
        socket.join(`user:${user.userId}`);

        socket.on('message', async (raw) => {
            let parsed;
            try {
                parsed = JSON.parse(raw);
            } catch (err) {
                Logger.warn(`[Signaling] Invalid JSON from ${user.userId}: ${err.message}`);
                return;
            }

            const { event, payload } = parsed;
            if (!event || !payload) return;

            try {
                switch (event) {
                    case 'join-call': {
                        const { callId } = payload;
                        if (!callId) return;

                        socket.join(`call:${callId}`);
                        await this.service.setUserCall(user.userId, callId);
                        Logger.log(`[Signaling] User ${user.userId} joined call ${callId}`);

                        // Notify others
                        socket.to(`call:${callId}`).emit('user-joined', { userId: user.userId });
                        break;
                    }

                    case 'leave-call': {
                        const callId = await this.service.getUserCall(user.userId);
                        if (callId) {
                            socket.leave(`call:${callId}`);
                            await this.service.clearUserCall(user.userId);
                            Logger.log(`[Signaling] User ${user.userId} left call ${callId}`);

                            socket.to(`call:${callId}`).emit('user-left', { userId: user.userId });
                        }
                        break;
                    }

                    case 'offer': {
                        const targetSocketId = await this.service.getUserSocket(payload.targetId);
                        if (targetSocketId) {
                            socket.to(targetSocketId).emit('offer', {
                                from: user.userId,
                                sdp: payload.sdp
                            });

                            await RabbitMQService.sendMessage({
                                model: 'call_notification',
                                action: 'incoming',
                                payload: { callerId: user.userId, calleeId: payload.targetId }
                            });
                        }
                        break;
                    }

                    case 'answer': {
                        const callerSocketId = await this.service.getUserSocket(payload.targetId);
                        if (callerSocketId) {
                            socket.to(callerSocketId).emit('answer', {
                                from: user.userId,
                                sdp: payload.sdp
                            });
                        }
                        break;
                    }

                    case 'ice-candidate': {
                        const peerSocketId = await this.service.getUserSocket(payload.targetId);
                        if (peerSocketId) {
                            socket.to(peerSocketId).emit('ice-candidate', {
                                from: user.userId,
                                candidate: payload.candidate
                            });
                        }
                        break;
                    }

                    case 'mute':
                    case 'unmute':
                    case 'video-off':
                    case 'video-on':
                    case 'screen-share-start':
                    case 'screen-share-stop': {
                        const callId = await this.service.getUserCall(user.userId);
                        if (callId) {
                            socket.to(`call:${callId}`).emit(event, {
                                userId: user.userId,
                                ...payload
                            });
                        }
                        break;
                    }

                    default:
                        Logger.warn(`[Signaling] Unknown event "${event}" from user ${user.userId}`);
                }
            } catch (err) {
                Logger.error(`[Signaling] Error handling event "${event}" from ${user.userId}: ${err.message}`);
            }
        });

        socket.on('disconnect', async () => {
            Logger.log(`[Signaling] User ${user.userId} disconnected`);

            const callId = await this.service.getUserCall(user.userId);
            if (callId) {
                socket.to(`call:${callId}`).emit('user-left', { userId: user.userId });
                await this.service.clearUserCall(user.userId);
            }

            await this.service.removeUser(user.userId);
        });
    }
}

module.exports = new SignalingController();
