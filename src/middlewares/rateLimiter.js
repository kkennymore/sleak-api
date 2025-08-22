/**
 * @fileoverview Express middleware for rate limiting to prevent abuse and DoS attacks.
 *
 * @module middlewares/rateLimiter
 *
 * @requires express-rate-limit
 *
 * @description
 * Limits incoming requests from a single IP address to 100 requests per minute.
 * If the limit is exceeded, responds with a 429 status and an error message.
 *
 * @example
 * // Usage in your Express app
 * const rateLimiter = require('./middlewares/rateLimiter');
 * app.use(rateLimiter);
 *
 * @returns {Function} Express middleware function that enforces rate limits.
 */
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // Limit each IP to 100 requests per minute
  message: { error: "Too many requests, slow down." }
});

module.exports = limiter;