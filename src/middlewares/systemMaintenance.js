const errors = require("../../config/errors/errors");
const { SystemMaintenanceModel } = require("../models");
const Logger = require("./../../core/app/Logger");

/**
 * Middleware to check if system is under maintenance
 */

module.exports = async (req, res, next) => {
  try {
    const systemMaintenanceModel = new SystemMaintenanceModel();
    const systemData = await systemMaintenanceModel.fetchData({ data: {systemMaintenanceOn: 1}, isCache: false });
    if (systemData && systemData.systemMaintenanceOn > 0) {
      return res.status(errors.MAINTENANCE_ONGOING.code).json({
        status: true,
        message: errors.MAINTENANCE_ONGOING.message,
        data: []
      });
    }
    next(); // continue to next middleware or route
  } catch (err) {
    Logger.error('Maintenance check failed:', err.message);
    return res.status(500).json({
      status: false,
      message: 'Internal server error during maintenance check'
    });
  }
}