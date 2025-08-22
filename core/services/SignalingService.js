/**
 * @file Handles RTC signaling with Redis + MySQL
 * @folder core/services/
 */
const BaseRTCService = require('../base/BaseRTCService');

class SignalingService extends BaseRTCService {
    /**
     * Register a user with their socket ID.
     * @param {string|number} userId 
     * @param {string} socketId 
     */
    async registerUser(userId, socketId) {
        await this.setRedis(`rtc:user:${userId}`, { socketId, online: true }, 3600);
    }

    /**
     * Get a user's active socket ID.
     * @param {string|number} userId 
     */
    async getUserSocket(userId) {
        const user = await this.getRedis(`rtc:user:${userId}`);
        return user ? user.socketId : null;
    }

    /**
     * Clean up user registration and active call info on disconnect.
     * @param {string|number} userId 
     */
    async removeUser(userId) {
        await Promise.all([
            this.delRedis(`rtc:user:${userId}`),
            this.delRedis(`rtc:call:user:${userId}`)
        ]);
    }

    /**
     * Mark a call as active in Redis (used for server-side metadata).
     * @param {string} callId 
     * @param {object} callData 
     */
    async setActiveCall(callId, callData) {
        await this.setRedis(`rtc:call:${callId}`, callData, 3600);
    }

    /**
     * Retrieve metadata for an active call.
     * @param {string} callId 
     */
    async getActiveCall(callId) {
        return await this.getRedis(`rtc:call:${callId}`);
    }

    /**
     * Associate a user with an active call.
     * @param {string|number} userId 
     * @param {string} callId 
     */
    async setUserCall(userId, callId) {
        await this.setRedis(`rtc:call:user:${userId}`, callId, 3600);
    }

    /**
     * Get the call ID a user is currently part of.
     * @param {string|number} userId 
     */
    async getUserCall(userId) {
        return await this.getRedis(`rtc:call:user:${userId}`);
    }

    /**
     * Remove a user's call association.
     * @param {string|number} userId 
     */
    async clearUserCall(userId) {
        await this.delRedis(`rtc:call:user:${userId}`);
    }
}

module.exports = SignalingService;
