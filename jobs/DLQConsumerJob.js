const cron2 = require('node-cron');
const AlertService = require('../core/services/AlertService');
const RabbitMQConnection = require('../core/app/RabbitMQConnection');
const config = require('../config/config');
const Logger = require('./../core/app/Logger');

let isConsuming = false;

async function startDLQConsumer() {
  if (isConsuming) return;
  try {
    const channel = await RabbitMQConnection.getChannel();
    isConsuming = true;
    for (const [model, queues] of Object.entries(config.rabbitmq.queues)) {
      const dlqName = queues.dlq;
      if (!dlqName) {
        Logger.warn(`[DLQConsumerJob] No DLQ configured for model: ${model}`);
        continue;
      }
      await channel.assertQueue(dlqName, { 
        durable: true,
        persistent: true 
      });

      channel.consume(dlqName, async (msg) => {
        Logger.warn(`[DLQConsumerJob] Starting DLQ consumer for model: ${dlqName} : ${msg.content.toString()}`);
        if (!msg) return;
        try {
          let message;
          try {
            message = JSON.parse(msg.content.toString());
          } catch (parseErr) {
            Logger.error(`[DLQConsumerJob] Failed to parse message from ${dlqName}: ${parseErr.message}`);
            channel.ack(msg);
            return;
          }
          const alertText = `*DLQ Alert from [${dlqName}]* \n\n*Payload:*\n\`\`\`${JSON.stringify(message, null, 2)}\`\`\``;
          await AlertService.sendSlackAlert(alertText);
          await AlertService.sendEmailAlert('DLQ Alert', alertText);
        } catch (alertErr) {
          Logger.error(`[DLQConsumerJob] Alert sending failed: ${alertErr.message || alertErr}`);
        } finally {
          channel.ack(msg);
        }
      }, { noAck: false });
    }
  } catch (err) {
    Logger.error(`[DLQConsumerJob] Failed to start DLQ consumer: ${err.message || err}`);
    isConsuming = false;
  }
}

const interval2 = Number(config?.crontime?.dlqConsumerTime) || 10;
if (config.rabbitmq.use_rabbit) {
  cron2.schedule(`*/${interval2} * * * * *`, async () => {
    try {
      await startDLQConsumer();
    } catch (err) {
      Logger.error('[DLQConsumerJob] Cron execution error:', err);
    }
  });
}