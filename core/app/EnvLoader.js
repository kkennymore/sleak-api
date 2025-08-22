// core/EnvLoader.js
/**
 * @module core/EnvLoader
 * @description
 * Loads environment variables from a `.env` file into `process.env`.
 * 
 * This utility reads the `.env` file located in the root directory of the project,
 * parses its contents line by line, and sets each valid `KEY=VALUE` pair as an
 * environment variable in the Node.js process.
 * 
 * Lines that are empty or start with `#` (comments) are ignored.
 * Keys and values are trimmed of whitespace. If a key already exists in `process.env`,
 * it will be overwritten by this loader.
 * 
 * This function is useful for projects that do not use external libraries like `dotenv`
 * but still need to support environment configuration using `.env` files.
 * 
 * @example
 * // Assuming .env contains:
 * // DB_HOST=localhost
 * // DB_PORT=3306
 * 
 * const loadEnv = require('./core/EnvLoader');
 * loadEnv();
 * console.log(process.env.DB_HOST); // 'localhost'
 * 
 * @function
 * @name loadEnv
 * @returns {void}
 */

const fs = require('fs');
const path = require('path');

function loadEnv() {
  const file = path.join(__dirname, './../../.env');
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, 'utf8');
  content.split('\n').forEach(line => {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('#')) return;

    const [key, ...rest] = trimmedLine.split('=');
    const value = rest.join('=');
    if (key && value) process.env[key.trim()] = value.trim();
  });
}

module.exports = loadEnv;
