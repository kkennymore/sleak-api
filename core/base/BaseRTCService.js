/**
 * @file Base service class for RTC-related operations.
 * Provides unified Redis + MySQL handling for RTC services.
 * @folder core/base/
 */

const RedisService = require('../cache/RedisService');
const Logger = require('../app/Logger');
const BaseModel = require('./BaseModel'); // For MySQL permanent storage if needed

class BaseRTCService {
    /**
     * @param {string} tableName - MySQL table for permanent storage (optional)
     */
    constructor(tableName = null) {
        this.tableName = tableName;
        if (tableName) {
            this.model = new BaseModel();
        }
    }

    /**
     * Store a value in Redis (auto-strategy) with optional TTL
     * @param {string} key
     * @param {Object} value
     * @param {number} ttl - in seconds
     */
    async setRedis(key, value, ttl = 3600) {
        try {
            await RedisService.set(key, value, ttl);
        } catch (err) {
            Logger.error(`[BaseRTCService] setRedis() error: ${err.message}`);
        }
    }

    /**
     * Get a value from Redis
     * @param {string} key
     * @returns {Object|null}
     */
    async getRedis(key) {
        try {
            return await RedisService.get(key);
        } catch (err) {
            Logger.error(`[BaseRTCService] getRedis() error: ${err.message}`);
            return null;
        }
    }

    /**
     * Delete a value from Redis
     * @param {string} key
     */
    async delRedis(key) {
        try {
            await RedisService.delete(key);
        } catch (err) {
            Logger.error(`[BaseRTCService] delRedis() error: ${err.message}`);
        }
    }

    /**
     * Push a participant into a Redis list (for rooms/conferences)
     * @param {string} listKey
     * @param {Object} participant
     */
    async addToList(listKey, participant) {
        try {
            const existing = (await this.getRedis(listKey)) || [];
            existing.push(participant);
            await this.setRedis(listKey, existing);
        } catch (err) {
            Logger.error(`[BaseRTCService] addToList() error: ${err.message}`);
        }
    }

    /**
     * Remove a participant from a Redis list
     * @param {string} listKey
     * @param {string} participantId
     */
    async removeFromList(listKey, participantId) {
        try {
            const existing = (await this.getRedis(listKey)) || [];
            const filtered = existing.filter(p => p.id !== participantId);
            await this.setRedis(listKey, filtered);
        } catch (err) {
            Logger.error(`[BaseRTCService] removeFromList() error: ${err.message}`);
        }
    }

    /**
     * If tableName is set, insert into MySQL
     * @param {Object} data
     */
    async insertToMySQL(data) {
        if (!this.tableName) return null;
        try {
            return await this.model.insert(this.tableName, data);
        } catch (err) {
            Logger.error(`[BaseRTCService] insertToMySQL() error: ${err.message}`);
            throw err;
        }
    }

    /**
     * If tableName is set, fetch from MySQL
     * @param {Object} data
     * @param {boolean} isAll
     */
    async fetchFromMySQL(data = {}, isAll = false) {
        if (!this.tableName) return null;
        try {
            return await this.model.fetchData(data, isAll);
        } catch (err) {
            Logger.error(`[BaseRTCService] fetchFromMySQL() error: ${err.message}`);
            throw err;
        }
    }
}

module.exports = BaseRTCService;
