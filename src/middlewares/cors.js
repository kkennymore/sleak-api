/**
 * @fileoverview Middleware to enable Cross-Origin Resource Sharing (CORS).
 * Configures CORS settings such as allowed origins, HTTP methods, and credentials.
 *
 * @module middlewares/cors
 *
 * @requires cors
 * @requires ../config/app.config
 *
 * @example
 * // Usage in your main Express app
 * const corsMiddleware = require('./middlewares/cors');
 * app.use(corsMiddleware);
 *
 * @description
 * - Allows requests from specified origin (`config.CORS_ORIGIN`) or all origins if not set.
 * - Supports common HTTP methods: GET, POST, PUT, PATCH, DELETE.
 * - Enables credentialed requests (cookies, authorization headers, etc.).
 */
const cors = require('cors');
const config = require("./../../config/config");

module.exports = cors({
  origin: config.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  credentials: true
});