const path = require('path');
const config = require("./../../config/config");
const Utils = require("./../../core/helpers/Util");
const RabbitMQService = require("./../services/RabbitMQService");
const Logger = require("./../app/Logger");

class MessageDispatcher {
  /**
   * Dispatches a message to RabbitMQ or directly processes it via model.
   * @param {string} model - Model name
   * @param {string} action - Action method name
   * @param {object} payload - Data to process
   * @param {number} priority - Queue priority (1 = highest)
   */
  static async dispatch(model, action, payload, priority = 5) {
    Logger.log(`[MessageDispatcher] Dispatching message for model: ${model}, action: ${action}`);
    const useRabbit = config.rabbitmq.use_rabbit ?? true;

    // Use validation method
    if (!Utils.isValidModelName(model)) {
      Logger.error(`[MessageDispatcher] Invalid or unsafe model name: ${JSON.stringify(model)}`);
      return;
    }
    
    if (useRabbit) {
      const queueConfig = config.rabbitmq.queues[model];
      Logger.warn(`${JSON.stringify(queueConfig)}`);
      if (!queueConfig || !queueConfig.main) {
        Logger.error(`[MessageDispatcher] No RabbitMQ queue config found for model: ${model}`);
        return;
      }
      Logger.log(`[MessageDispatcher] AFTER RABBIT OBJ Dispatching message for model: ${model}, action: ${action}`);
      return await RabbitMQService.sendMessage({ model, action, payload }, priority);
    } else {
      try {
        const ModelClass = require(path.resolve(__dirname, `../../src/models/${model}`));
        Logger.log(`[MessageDispatcher] Processing directly: ${model}.${action}`);

        const instance = new ModelClass();
        if (typeof instance.processMessage === 'function') {
          return await instance.processMessage({ model, action, payload });
        } else {
          Logger.warn(`[MessageDispatcher] No processMessage method found on instance of model: ${model}`);
        }
      } catch (err) {
        Logger.error(`[MessageDispatcher] Failed to process message for model: ${model}`, err);
      }
    }
  }
}

module.exports = MessageDispatcher;
