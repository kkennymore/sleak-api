const RabbitMQConnection = require("./../app/RabbitMQConnection");
const config = require("./../../config/config");
const Logger = require('../app/Logger');

class RabbitMQService {
  async init() {
    if (this.channel) return;
    this.channel = await RabbitMQConnection.getChannel();
    const { queues, prefetch_count } = config.rabbitmq;

    for (const key in queues) {
      const q = queues[key];
      await this.channel.assertQueue(q.main, {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': '',
          'x-dead-letter-routing-key': q.retry
        }
      });

      await this.channel.assertQueue(q.retry, {
        durable: true,
        arguments: {
          'x-dead-letter-exchange': '',
          'x-dead-letter-routing-key': q.main,
          'x-message-ttl': config.rabbitmq.retry_delays_ms_default || 900000
        }
      });

      await this.channel.assertQueue(q.dlq, { durable: true });
    }

    await this.channel.prefetch(prefetch_count);
  }

  async sendMessage({ model, action, payload }, priority = 5) {
    await this.init();
    Logger.warn(`${JSON.stringify(model)}`);
    const queueInfo = config.rabbitmq.queues[model];
    Logger.warn(`${JSON.stringify(queueInfo)}`);
    if (!queueInfo) throw new Error(`No RabbitMQ queue config found for model: ${model}`);

    const msg = {
      model,
      action,
      payload,
      retryCount: 0
    };

    this.channel.sendToQueue(queueInfo.main, Buffer.from(JSON.stringify(msg)), {
      durable: true,
      persistent: true,
      priority
    });
  }

  /**
* Checks queue for any user data matching the fetch payload.
* This is a peek-only, one-time, non-consuming fetch.
*/
  async checkUserInQueue(model, data = {}) {
    await this.init();
    const queueInfo = config.rabbitmq.queues[model];
    if (!queueInfo) throw new Error(`No RabbitMQ queue config for model: ${model}`);

    const msg = await this.channel.get(queueInfo.main, { noAck: true });
    if (!msg) return null;

    const message = JSON.parse(msg.content.toString());
    if (typeof message.payload === 'object') {
      let user = message.payload;
      // if its an array
      if (user[0].data && typeof user[0].data === 'object') {
        user.map((ele, index) => {
          if (ele.table && ele.table === 'users') {
            user = ele.data;
          }
        });
      }
      const match =
        (!data.userId || user.userId === data.userId || user.userId === data.userId) ||
        (!data.username || user.username === data.username || user.username === data.username) ||
        (!data.userEmail || user.userEmail === data.userEmail || user.userEmail === data.userEmail) ||
        (!data.phone || user.phone === data.phone || user.phone === data.phone);

      if (match) return user;
    }

    return null;
  }


  async getOnce(model, onMessage) {
    await this.init();

    const queueInfo = config.rabbitmq.queues[model];
    if (!queueInfo) throw new Error(`No RabbitMQ queue config found for model: ${model}`);

    const msg = await this.channel.get(queueInfo.main, { noAck: false });
    if (msg) {
      const message = JSON.parse(msg.content.toString());
      try {
        await onMessage(message);
        this.channel.ack(msg);
      } catch (err) {
        Logger.error(`[RabbitMQService] Error processing message for ${message.model}:`, err);
        message.retryCount = (message.retryCount || 0) + 1;
        try {
          if (message.retryCount <= config.rabbitmq.max_retries) {
            const delay = (config.rabbitmq.retry_delays_ms && config.rabbitmq.retry_delays_ms[message.retryCount - 1]) || config.rabbitmq.retry_delays_ms_default;
            await this._retry(queueInfo.retry, message, delay);
            this.channel.ack(msg);
          } else {
            Logger.warn(`[RabbitMQService] Max retries exceeded for ${message.model}; sending to DLQ`);
            await this.channel.sendToQueue(queueInfo.dlq, Buffer.from(JSON.stringify(message)), {
              durable: true,
              persistent: true
            });
            this.channel.ack(msg);
          }
        } catch (retryError) {
          Logger.error('[RabbitMQService] Failed to requeue message:', retryError);
          // Do not ack — let it requeue on its own
        }
      }
    }
  }

  async _retry(retryQueue, message, delay) {
    Logger.log(`[RabbitMQService] Retrying message in ${delay}ms via queue ${retryQueue}`, message);
    await new Promise(resolve => setTimeout(resolve, delay));
    await this.channel.sendToQueue(retryQueue, Buffer.from(JSON.stringify(message)), {
      durable: true,
      persistent: true,
      priority: message.priority || 5
    });
  }
}

module.exports = new RabbitMQService();