const fs = require('fs');
const path = require('path');
const fsp = fs.promises;
const crypto = require('crypto');

const CACHE_DIR = path.join(__dirname, '../user-cache');
const hashKey = key => crypto.createHash('md5').update(key).digest('hex');
const safeFileName = key => key.replace(/[^a-zA-Z0-9_\-]/g, '_') + '.json';

const getFilePath = key => {
  const hashed = hashKey(key);
  const subdir = path.join(CACHE_DIR, hashed[0], hashed[1]);
  return { dir: subdir, full: path.join(subdir, safeFileName(key)) };
};

module.exports = {
  async init() {
    await fsp.mkdir(CACHE_DIR, { recursive: true });
    console.log('✅ File cache initialized');
    return true;
  },

  async get(key) {
    const { full } = getFilePath(key);
    if (!fs.existsSync(full)) return null;

    const content = await fsp.readFile(full, 'utf8');
    const entry = JSON.parse(content);
    const now = Math.floor(Date.now() / 1000);
    return (now - entry.timestamp < entry.ttl) ? entry.data : null;
  },

  async set(key, data, ttl = 3600) {
    const { dir, full } = getFilePath(key);
    await fsp.mkdir(dir, { recursive: true });
    const now = Math.floor(Date.now() / 1000);
    const entry = { data, timestamp: now, ttl };
    await fsp.writeFile(full, JSON.stringify(entry), 'utf8');
  },

  async delete(key) {
    const { full } = getFilePath(key);
    if (fs.existsSync(full)) await fsp.unlink(full);
  },

  // ✅ Pattern-based key lookup
  async keys(pattern) {
    const regex = new RegExp(
      '^' + pattern.replace(/\*/g, '.*').replace(/\?/g, '.') + '$'
    );
    return Object.keys(cache).filter((key) => regex.test(key));
  },

  // ✅ (Optional) Clear entire cache
  async clearAll() {
    cache = {};
    saveCache();
  },

  async getAll() {
    const allData = {};
    const walk = async dir => {
      const items = await fsp.readdir(dir, { withFileTypes: true });
      for (const item of items) {
        const fullPath = path.join(dir, item.name);
        if (item.isDirectory()) {
          await walk(fullPath);
        } else if (item.name.endsWith('.json')) {
          try {
            const raw = await fsp.readFile(fullPath, 'utf8');
            const parsed = JSON.parse(raw);
            if (parsed?.data) {
              const key = path.basename(item.name, '.json');
              allData[key] = parsed.data;
            }
          } catch (_) { }
        }
      }
    };
    await walk(CACHE_DIR);
    return allData;
  }
};
