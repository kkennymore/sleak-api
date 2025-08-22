// core/cache/strategies/UpstashStrategy.js

const { Redis } = require('@upstash/redis');
const config = require('../../../config/config');

let redis = null;

const UpstashStrategy = {
  async init() {
    try {
      redis = new Redis({
        url: config.upstash.url,
        token: config.upstash.token
      });

      // Simple test to check connectivity
      await redis.set('__ping__', 'pong', { ex: 5 });
      const pingResponse = await redis.get('__ping__');
      if (pingResponse !== 'pong') throw new Error('Upstash ping failed');

      console.log('✅ Upstash Redis connected');
      return true;
    } catch (err) {
      console.warn('⚠️ Upstash not available:', err.message);
      return false;
    }
  },

  async get(key) {
    try {
      const result = await redis.get(key);
      return JSON.stringify(result) ?? null;
    } catch (err) {
      console.error(`❌ Upstash GET error for key "${key}":`, err.message);
      return null;
    }
  },

  async set(key, data, ttl = 3600) {
    try {
      await redis.set(key, data, { ex: ttl });
    } catch (err) {
      console.error(`❌ Upstash SET error for key "${key}":`, err.message);
    }
  },

  async delete(key) {
    try {
      await redis.del(key);
    } catch (err) {
      console.error(`❌ Upstash DELETE error for key "${key}":`, err.message);
    }
  },

  async keys(pattern) {
    // NOTE: Upstash supports SCAN but not KEYS directly in REST API
    // So we fetch and filter manually using scanIterator
    const matched = [];
    for await (const key of redis.scanIterator()) {
      if (new RegExp('^' + pattern.replace(/\*/g, '.*')).test(key)) {
        matched.push(key);
      }
    }
    return matched;
  },

  async clearAll() {
    for await (const key of redis.scanIterator()) {
      await redis.del(key);
    }
  },
  async getAll() {
    const keys = await redis.keys('*');
    const all = {};
    for (const key of keys) {
      const val = await redis.get(key);
      all[key] = val ? val : null;
    }
    return JSON.stringify(all);
  }
};

module.exports = UpstashStrategy;
