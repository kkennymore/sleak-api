const path = require('path');
const requireDirectory = require('require-directory');

module.exports = async function bootstrapGlobalScope(io) {
  const Logger = require('../core/app/Logger');
  const config = require('../config/config');

  const loadDirectory = (dirPath) => {
    return requireDirectory(module, dirPath);
  };

  // Load components
  const configModules = loadDirectory(path.join(__dirname, '../config'));
  const errorModules = loadDirectory(path.join(__dirname, '../config/errors'));
  const coreModules = loadDirectory(path.join(__dirname, '../core/app'));

  // ✅ Connect MQTT
  let MqttService;
  try {
    MqttService = require('../core/services/MqttService');
    await MqttService.connect();
    Logger?.log?.('[Bootstrap] MQTT Service connected successfully.');
  } catch (err) {
    Logger?.error?.('[Bootstrap] Failed to initialize MQTT Service:', err.message);
  }

  // ✅ Background jobs
  const Jobs = requireDirectory(module, path.join(__dirname, '../jobs'));
  const startBackgroundJobs = () => {
    Object.entries(Jobs).forEach(([key, job]) => {
      if (typeof job === 'function') {
        Logger?.log?.(`Starting background job: ${key}`);
        job();
      } else {
        Logger?.warn?.(`Job "${key}" is not a function and was skipped.`);
      }
    });
  };

  // ✅ RabbitMQ Call Consumer (run immediately if enabled)
  if (String(config.rabbitmq.use_rabbit).toLowerCase() === "true") {
    require("./call.consumer")();
  }

  // ✅ Mediasoup SFU
  let MediaServer;
  try {
    MediaServer = require('./media.server');
    await MediaServer.createWorkers();
    Logger.log('[Bootstrap] Mediasoup SFU initialized successfully.');
  } catch (err) {
    Logger.error('[Bootstrap] Failed to start Mediasoup SFU:', err);
    process.exit(1);
  }

  // ✅ WebRTC Call Media Gateway
  if (io) {
    require("../core/services/CallMediaGateway")(io);
    Logger.log("[Bootstrap] Call Media Gateway initialized.");
  }

  // ✅ Return all required resources to caller
  return {
    config: configModules,
    errors: errorModules,
    core: coreModules,
    MqttService,
    MediaServer,
    startBackgroundJobs
  };
};
