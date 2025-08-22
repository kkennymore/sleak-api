// config/statusCodes.js

module.exports = {
  // 2xx: Success
  SUCCESS: {
    code: 200,
    message: 'Request completed successfully.'
  },
  CREATED: {
    code: 201,
    message: 'Processing received user data.'
  },
  ACCEPTED: {
    code: 202,
    message: 'Request accepted but not yet processed.'
  },
  NO_CONTENT: {
    code: 208,
    message: 'Request succeeded but returned no content.'
  },

  WRONG_USERNAME_OR_PASS: {
    code: 206,
    message: 'Invalid login credentials, check username or password'
  },

  ACCOUNT_NOT_VALIDATED: {
    code: 211,
    message: 'Account not validated'
  },
  OTP_CODE_SENT:{
    code: 222,
    message: 'OTP sent. Please verify to complete login.',
  },
  CLEAR_DEVICE:{
    code: 299,
    message: "This device is already in our system, check your email for details to clear device if you want to reuse this device"
  },
  NOT_MODIFIED: {
    code: 304,
    message: 'Resource not modified since last request.'
  },
  ALREADY_ACTIVATED: {
    code: 403,
    message: 'Activated already'
  },

  BAD_REQUEST: {
    code: 400,
    message: 'The server could not understand the request due to invalid syntax.'
  },
  MISSING_FIELDS: {
    code: 400,
    message: 'Missing required fields in the request payload.'
  },
  UNAUTHORIZED: {
    code: 401,
    message: 'Authentication is required and has failed or not been provided.'
  },
  INVALID_CREDENTIALS: {
    code: 401,
    message: 'Invalid data provided.'
  },
  FORBIDDEN: {
    code: 403,
    message: 'Authenticated but access is forbidden to the requested resource.'
  },
  ACCOUNT_BLOCKED: {
    code: 403,
    message: 'Account Blocked temprarilly'
  },
  ACCOUNT_BANNED: {
    code: 403,
    message: 'Account Banned'
  },
  NOT_FOUND: {
    code: 404,
    message: 'The requested resource could not be found'
  },
  USER_NOT_FOUND: {
    code: 404,
    message: 'User does not exist in the system.'
  },
  METHOD_NOT_ALLOWED: {
    code: 405,
    message: 'HTTP method is not allowed for the requested resource.'
  },
  NOT_ACCEPTABLE: {
    code: 406,
    message: 'Requested resource is not acceptable according to the Accept headers.'
  },
  CONFLICT: {
    code: 409,
    message: 'A conflict occurred with the current state of the resource.'
  },
  USER_ALREADY_EXISTS: {
    code: 409,
    message: 'A user with the provided details already exists.'
  },
  DATA_VALIDATED_ALREADY: {
    code: 409,
    message: 'validated already.'
  },
  UNSUPPORTED_MEDIA_TYPE: {
    code: 415,
    message: 'The server does not support the media type transmitted in the request.'
  },
  UNPROCESSABLE_ENTITY: {
    code: 422,
    message: 'Request was well-formed but could not be processed due to semantic errors.'
  },
  VALIDATION_FAILED: {
    code: 422,
    message: 'Data validation failed. Check the input and try again.'
  },
  TOO_MANY_REQUESTS: {
    code: 429,
    message: 'Too many requests sent in a given amount of time (rate limiting).'
  },

  // 5xx: Server Errors
  INTERNAL_SERVER_ERROR: {
    code: 500,
    message: 'An unexpected error occurred on the server.'
  },
  MAINTENANCE_ONGOING: {
    code: 531,
    message: 'Service Unavailable, Maintenance Ongoing at the moment'
  },
  NOT_IMPLEMENTED: {
    code: 501,
    message: 'The server does not support the functionality required to fulfill the request.'
  },
  BAD_GATEWAY: {
    code: 502,
    message: 'Received an invalid response from the upstream server.'
  },
  SERVICE_UNAVAILABLE: {
    code: 503,
    message: 'The server is currently unavailable (overloaded or down).'
  },
  GATEWAY_TIMEOUT: {
    code: 504,
    message: 'The upstream server failed to send a request in time.'
  }
};
