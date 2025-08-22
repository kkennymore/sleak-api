const amqp = require('amqplib');
const {config: config} = require('../config/config');

async function purgeDLQ() {
    const connection = await amqp.connect(config.rabbit.url);
    const channel = await connection.createChannel();

    await channel.assertQueue(config.rabbit.dlq, { durable: true });
    const result = await channel.purgeQueue(config.rabbit.dlq);

    console.log(`[DLQCleaner] Purged DLQ. Messages removed: ${result.messageCount}`);

    await channel.close();
    await connection.close();
}

async function reprocessDLQ() {
    const connection = await amqp.connect(config.rabbit.url);
    const channel = await connection.createChannel();

    await channel.assertQueue(config.rabbit.dlq, { durable: true });
    await channel.assertQueue(config.rabbit.queue, { durable: true });

    let message;
    do {
        message = await channel.get(config.rabbit.dlq, { noAck: false });
        if (message) {
            console.log('[DLQCleaner] Reprocessing message:', message.content.toString());
            channel.sendToQueue(config.rabbit.queue, message.content, { persistent: true });
            channel.ack(message);
        }
    } while (message);

    console.log('[DLQCleaner] Reprocessing completed');
    await channel.close();
    await connection.close();
}

const arg = process.argv[2];
if (arg === 'purge') {
    purgeDLQ();
} else if (arg === 'reprocess') {
    reprocessDLQ();
} else {
    console.log('Usage: node dlq-cleaner.js [purge|reprocess]');
}
