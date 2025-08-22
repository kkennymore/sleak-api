const config = require('../../config/config');
const RedisStrategy = require('./strategies/RedisStrategy');
const UpstashStrategy = require('./strategies/UpstashStrategy');
const FileCacheStrategy = require('./strategies/FileCacheStrategy');
const LRUCacheStrategy = require('./strategies/LRUCacheStrategy');

let strategy = null;

(async () => {
  if (String(config.redis.USE_REDIS).toLowerCase() === 'true' && await RedisStrategy.init()) {
    strategy = RedisStrategy;
  } else if (String(config.upstash.use_upstash).toLowerCase() === 'true' && await UpstashStrategy.init()) {
    strategy = UpstashStrategy;
  } else if (String(config.fileCache.use_lru_cache).toLowerCase() === 'true' && await LRUCacheStrategy.init()) {
    strategy = LRUCacheStrategy;
  } else if (String(config.fileCache.use_file_cache).toLowerCase() === 'true' && await FileCacheStrategy.init()) {
    strategy = FileCacheStrategy;
  }
})();

module.exports = {
  async get(key) {
    if (!strategy) return null;
    try { 
      const cached = await strategy.get(key);
      return JSON.parse(cached); 
    } catch (err) {
      console.error('❌ Cache GET error:', err.message);
      return null;
    }
  },

  async set(key, data, ttl = 3600) {
    if (!strategy) return;
    try { await strategy.set(key, JSON.stringify(data), ttl); } catch (err) {
      console.error('❌ Cache SET error:', err.message);
    }
  },

  async delete(key) {
    if (!strategy) return;
    try { await strategy.delete(key); } catch (err) {
      console.error('❌ Cache DELETE error:', err.message);
    }
  },

  async keys(pattern){
    if (!strategy) return;
    try { await strategy.keys(pattern); } catch (err) {
      console.error('❌ Keys error:', err.message);
    }
  },

  async clearAll(){
    if (!strategy) return;
    try { await strategy.clearAll(); } catch (err) {
      console.error('❌ Clear all error:', err.message);
    }
  },

  async getAll() {
    if (!strategy || typeof strategy.getAll !== 'function') return {};
    try { 
      const cached = await strategy.getAll();
      return JSON.parse(cached); 
    } catch (err) {
      console.error('❌ Cache GET_ALL error:', err.message);
      return {};
    }
  }
};
