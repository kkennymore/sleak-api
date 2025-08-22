const cron = require('node-cron');
const Models = require('../src/models');
const config = require('../config/config');
const RabbitMQService = require('../core/services/RabbitMQService');
const Logger = require('../core/app/Logger');

async function startUserConsumer() {
  for (const model of Object.keys(config.rabbitmq.queues)) {
    let hasMore = true;
    while (hasMore) {
      hasMore = false;
      await RabbitMQService.getOnce(model, async (message) => {
        hasMore = true;
        try {
          if (!message || !message.model) {
            Logger.warn('[UserConsumerJob] Skipped empty or invalid message');
            return;
          }
          const ModelClass = Models[message.model];
          if (!ModelClass) {
            Logger.warn(`[UserConsumerJob] Model not found: ${message.model}`);
            return;
          }
          const modelInstance = new ModelClass();
          if (typeof modelInstance.processMessage === 'function') {
            await modelInstance.processMessage(message);
          } else {
            Logger.warn(`[UserConsumerJob] No processMessage() for model: ${message.model}`);
          }
        } catch (err) {
          Logger.error(`[UserConsumerJob] Error processing message for ${message.model}:`, err);
        }
      });
    }
  }
}

const interval = Number(config?.crontime?.userConsumerTime) || 10;
if (config.rabbitmq.use_rabbit) {
  cron.schedule(`*/${interval} * * * * *`, async () => {
    try {
      await startUserConsumer();
    } catch (err) {
      Logger.error('[UserConsumerJob] Cron execution failed:', err);
    }
  });
}