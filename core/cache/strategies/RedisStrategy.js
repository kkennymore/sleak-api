const redis = require('redis');
const config = require('../../../config/config');
let client = null;

const RedisStrategy = {
  async init() {
    try {
      client = redis.createClient({
        socket: {
          host: config?.redis?.host,
          port: Number(config?.redis?.port)
        },
        password: config?.redis?.password || undefined
      });
      // 
      if (await client.connect()) {
        console.log('✅ Redis connected');
        return true;
      }
      console.log('❌ Redis not connected');
      return false;
    } catch (err) {
      console.warn('⚠️ Redis not available:', err.message);
      return false;
    }
  },

  async get(key) {
    const val = await client.get(key);
    return val ? val : null;
  },

  async set(key, data, ttl = 3600) {
    await client.set(key, data, { EX: ttl });
  },

  async delete(key) {
    await client.del(key);
  },
  // ✅ Add this method:
  async keys(pattern) {
    await client.keys(pattern);
  },
  async clearAll() {
    await client.clear();
  },
  async getAll() {
    const keys = await client.keys('*');
    const all = {};
    for (const key of keys) {
      const val = await client.get(key);
      all[key] = val ? val : null;
    }
    return all;
  }
};

module.exports = RedisStrategy;