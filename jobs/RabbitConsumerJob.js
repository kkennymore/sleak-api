// cron/UserConsumerJob.js

const cron = require('node-cron');
const path = require('path');
const Models = require(path.join(__dirname, '../src/models'));
const RabbitMQService = require('../core/services/RabbitMQService');
const config = require("./../config/config");
const Logger = require("./../core/app/Logger");

async function startConsumer() {
  const queues = config.rabbitmq.queues;
  for (const model of Object.keys(queues)) {
    await RabbitMQService.getOnce(model, async (message) => {
      try {
        if (!message || !message.model) {
          Logger.warn('[RabbitConsumerJob] Skipped empty or invalid message');
          return;
        }

        const ModelClass = Models[message.model];
        if (!ModelClass) {
          Logger.warn(`[RabbitConsumerJob] Model not found: ${message.model}`);
          return;
        }

        const modelInstance = new ModelClass();

        if (typeof modelInstance.processMessage === 'function') {
          await modelInstance.processMessage(message);
        } else {
          Logger.warn(`[RabbitConsumerJob] No processMessage() found for model: ${message.model}`);
        }
      } catch (err) {
        Logger.error(`[RabbitConsumerJob] Error processing message for model: ${message.model}, Error: ${err.message}`);
      }
    });
  }
}

const interval = Number(config.crontime?.rabbitConsumerTime || 10);
if (config.rabbitmq.use_rabbit) {
  cron.schedule(`*/${interval} * * * * *`, async () => {
    try {
      await startConsumer();
    } catch (err) {
      Logger.error('[RabbitConsumerJob] Cron execution failed:', err);
    }
  });
}
