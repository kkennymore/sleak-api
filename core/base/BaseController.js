const js2xmlparser = require('js2xmlparser');
const config = require("./../../config/config");

class BaseController {
  constructor() {}

  /**
   * Sends a response to the client in JSON or XML format.
   * 
   * @param {object} res - Express response object
   * @param {object} data - Data to send in the response
   * @param {number} [status=200] - HTTP status code
   */
  response(res, data, status = 200) {
    // Determine response format from query param or global config
    const format = (res.req.query.format || config.responseFormat || 'json').toLowerCase();

    if (format === 'xml') {
      // Convert data object to XML string
      const xmlData = js2xmlparser.parse("response", data);
      res.set('Content-Type', 'application/xml');
      return res.status(status).send(xmlData);
    } else {
      // Default JSON response
      res.set('Content-Type', 'application/json');
      return res.status(status).json(data);
    }
  }

  /**
   * Sends an error response with a standardized error format.
   * 
   * @param {object} res - Express response object
   * @param {number} [code=1000] - Error code defined in config.errorCodes
   * @param {string} [details=''] - Optional additional error details
   * @param {number} [status=400] - HTTP status code for the error response
   */
  error(res, code = 1000, details = '', status = 400) {
    const message = config.errorCodes && config.errorCodes[code] 
      ? config.errorCodes[code] 
      : 'Unknown error';

    res.set('Content-Type', 'application/json');
    return res.status(status).json({ error: { code, message, details } });
  }
}

module.exports = BaseController;