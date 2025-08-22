/**
 * @fileoverview Middleware to add a standardized API response method to the response object.
 *
 * @module middlewares/responseFormatter
 *
 * @requires js2xmlparser
 *
 * @description
 * Adds `res.apiResponse(data, status)` method that sends response data in JSON or XML format
 * based on the `Accept` header from the client request.
 *
 * - If `Accept` header includes 'application/xml', response is sent as XML.
 * - Otherwise, defaults to JSON response.
 *
 * @param {object} req - Express request object.
 * @param {object} res - Express response object, extended with `apiResponse` method.
 * @param {function} next - Express next middleware function.
 *
 * @example
 * // Usage in route handler
 * app.get('/user', (req, res) => {
 *   const userData = { id: 1, name: 'John Doe' };
 *   res.apiResponse(userData); // Will respond with JSON or XML depending on Accept header
 * });
 */
const js2xmlparser = require("js2xmlparser");

module.exports = (req, res, next) => {
  res.apiResponse = (data, status = 200) => {
    const type = req.headers['accept'] || 'application/json';

    if (type.includes('application/xml')) {
      res.setHeader('Content-Type', 'application/xml');
      return res.status(status).send(js2xmlparser.parse("response", data));
    }

    res.setHeader('Content-Type', 'application/json');
    res.status(status).json(data);
  };
  next();
};