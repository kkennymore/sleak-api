/**
 * @fileoverview Global error-handling middleware.
 * Handles unexpected server errors and returns standardized JSON responses.
 *
 * @module middlewares/errorHandler
 *
 * @requires ../config/app.config
 *
 * @example
 * // Usage in your Express app (should be defined after all routes)
 * const errorHandler = require('./middlewares/errorHandler');
 * app.use(errorHandler);
 *
 * @description
 * - Logs the error stack to the console if `config.ERROR_DISPLAY` is enabled.
 * - Sends a 500 Internal Server Error response with either the actual error message (in development) or a generic message (in production).
 *
 * @param {Error} err - The error object caught by Express.
 * @param {Request} req - Express request object.
 * @param {Response} res - Express response object.
 * @param {Function} next - Express next middleware function.
 */
const config = require("./../../config/config");
const Logger = require("./../../core/app/Logger");
module.exports = (err, req, res, next) => {
  if (config.ERROR_DISPLAY) {
    Logger.error(err.stack);
    return res.status(500).json({ error: err.message });
  }

  return res.status(500).json({ error: 'Internal Server Error' });
};