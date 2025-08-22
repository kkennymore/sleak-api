// src/middlewares/auth.js
const jwt = require('jsonwebtoken');
const config = require('../../config/config');

/**
 * Middleware to validate JWT and roles.
 * Attaches `req.user` and `req.auth` to access user inside controllers.
 */
module.exports = (roles = []) => {
  if (typeof roles === 'string') roles = [roles];

  return (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({status: 401, message: 'Authorization header missing or malformed', data: [] });
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, config.JWT_SECRET);
      req.user = decoded;

      // Role validation
      if (roles.length && !roles.includes(decoded.userAccountType)) {
        return res.status(403).json({status: 403, message: 'Forbidden: Insufficient role permissions', data: [] });
      }

      // Globally available in controller scope
      req.auth = () => req.user;

      next();
    } catch (err) {
      console.error('JWT verification failed:', err.message);
      return res.status(401).json({ status: 401, message: 'Invalid or expired token', data: [] });
    }
  };
};
