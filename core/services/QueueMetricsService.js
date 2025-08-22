const amqp = require('amqplib');
const config = require('../../config/config');
const Logger = require("./../app/Logger");

class RabbitMQService {
    constructor() {
        this.channel = null;
        this.connection = null;
    }

    async init() {
        if (!this.connection) {
            this.connection = await amqp.connect(config.rabbitmq.url);
            this.channel = await this.connection.createChannel();

            await this.channel.prefetch(config.rabbitmq.prefetch_count);

            // Dynamically setup all queues (main, retry, dlq)
            for (const [key, q] of Object.entries(config.rabbitmq.queues)) {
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
                        'x-dead-letter-routing-key': q.main
                    }
                });

                await this.channel.assertQueue(q.dlq, { durable: true });

                Logger.log(`[RabbitMQService] Queues for ${key} initialized.`);
            }
        }
    }

    async sendMessage(queueKey, message, priority = 5) {
        await this.init();

        const queueConfig = config.rabbitmq.queues[queueKey];
        if (!queueConfig) throw new Error(`Queue key "${queueKey}" not found in config.rabbitmq.queues`);

        const payload = {
            ...message,
            retryCount: message.retryCount || 0
        };

        this.channel.sendToQueue(queueConfig.main, Buffer.from(JSON.stringify(payload)), {
            persistent: true,
            priority
        });

        Logger.log(`[RabbitMQService] Message sent to queue [${queueConfig.main}]:`, payload);
    }

    async consumeMessages(queueKey, onMessage) {
        await this.init();

        const queueConfig = config.rabbitmq.queues[queueKey];
        if (!queueConfig) throw new Error(`Queue key "${queueKey}" not found in config.rabbitmq.queues`);

        await this.channel.consume(queueConfig.main, async (msg) => {
            if (msg) {
                const message = JSON.parse(msg.content.toString());
                Logger.log(`[RabbitMQService] Consuming message from [${queueConfig.main}]:`, message);

                try {
                    await onMessage(message);
                    this.channel.ack(msg);
                } catch (err) {
                    Logger.error(`[RabbitMQService] Error processing message:`, err);

                    message.retryCount = (message.retryCount || 0) + 1;

                    if (message.retryCount <= config.rabbitmq.max_retries) {
                        const delay = config.rabbitmq.retry_delays_ms[message.retryCount - 1] || 30000;
                        await this.sendRetryMessage(queueKey, message, delay);
                        this.channel.ack(msg);
                    } else {
                        Logger.warn(`[RabbitMQService] Max retries exceeded. Sending to DLQ: ${queueConfig.dlq}`);
                        this.channel.sendToQueue(queueConfig.dlq, Buffer.from(JSON.stringify(message)), {
                            persistent: true
                        });
                        this.channel.ack(msg);
                    }
                }
            }
        }, { noAck: false });
    }

    async sendRetryMessage(queueKey, message, delay) {
        const queueConfig = config.rabbitmq.queues[queueKey];
        if (!queueConfig) throw new Error(`Queue key "${queueKey}" not found in config.rabbitmq.queues`);

        Logger.log(`[RabbitMQService] Retrying message after ${delay}ms to queue [${queueConfig.retry}]:`, message);
        await new Promise(resolve => setTimeout(resolve, delay));

        this.channel.sendToQueue(queueConfig.retry, Buffer.from(JSON.stringify(message)), {
            persistent: true,
            priority: message.priority || 5
        });
    }
}

module.exports = new RabbitMQService();