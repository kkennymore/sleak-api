// LRUCacheStrategy.js
const { LRUCache } = require('lru-cache');

const DEFAULT_TTL = 1000 * 60 * 60; // 1 hour

const cache = new LRUCache({
  max: 1000,
  ttl: DEFAULT_TTL
});

const LRUCacheStrategy = {
  /**
   * Initialize LRUCache-based in-memory cache
   */
  async init() {
    try {
      console.log('✅ LRUCache-based in-memory cache enabled');
      return true;
    } catch (err) {
      console.error('❌ LRUCache cache init error:', err.message);
      return false;
    }
  },

  /**
   * Get a value from cache
   */
  async get(key) {
    try {
      const value = cache.get(key);
      return value ?? null;
    } catch (err) {
      console.error(`❌ LRUCache GET error for "${key}":`, err.message);
      return null;
    }
  },

  /**
   * Set a value into cache
   */
  async set(key, data, ttlSeconds = DEFAULT_TTL / 1000) {
    try {
      cache.set(key, data, { ttl: ttlSeconds * 1000 });
    } catch (err) {
      console.error(`❌ LRUCache SET error for "${key}":`, err.message);
    }
  },

  /**
   * Delete a key from cache
   */
  async delete(key) {
    try {
      cache.delete(key);
    } catch (err) {
      console.error(`❌ LRUCache DELETE error for "${key}":`, err.message);
    }
  },

  // ✅ Add this method for LRU cache pattern matching
  async keys(pattern) {
    const regex = new RegExp(
      '^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
    );
    return cache.keys().filter((key) => regex.test(key));
  },
  // ✅ Clear all keys in the LRU cache
  async clearAll() {
    cache.clear();
  },

  /**
   * Return all current cache key-value pairs
   */
  getAll() {
    try {
      const result = {};
      for (const key of cache.keys()) {
        result[key] = cache.get(key);
      }
      return Promise.resolve(result);
    } catch (err) {
      console.error('❌ LRUCache GET_ALL error:', err.message);
      return Promise.resolve({});
    }
  }

};

module.exports = LRUCacheStrategy;
