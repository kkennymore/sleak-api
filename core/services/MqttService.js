const mqtt = require('mqtt');
const config = require('../../config/config');
const Logger = require("./../app/Logger");

class MqttService {
  static client = null;

  static connect() {
    return new Promise((resolve, reject) => {
      const brokerUrl = config.mqtt.url;
      if (!brokerUrl) {
        Logger.error('[MQTT] MQTT_BROKER_URL is not defined');
        return reject(new Error('MQTT_BROKER_URL is missing'));
      }

      const clientId = `api-server-${Date.now()}`;
      this.client = mqtt.connect(`mqtt://${brokerUrl}`, {
        clientId,
        clean: true,
        connectTimeout: 4000,
        reconnectPeriod: 2000, // Try to reconnect every 2 seconds
      });

      this.client.on('connect', () => {
        Logger.log('[MQTT] Connected to broker');
        resolve(true);
      });

      this.client.on('reconnect', () => {
        Logger.warn('[MQTT] Attempting to reconnect...');
      });

      this.client.on('close', () => {
        Logger.warn('[MQTT] Connection closed');
      });

      this.client.on('offline', () => {
        Logger.warn('[MQTT] Client went offline');
      });

      this.client.on('error', err => {
        Logger.error('[MQTT] Connection Error:', err.stack || err.message || err);
        // Optionally reject only once during initial connect
      });

      this.client.on('end', () => {
        Logger.log('[MQTT] Connection ended');
      });
    });
  }

  static publish(topic, payload, options = { qos: 2, retain: false }) {
    if (!this.client || !this.client.connected) {
      Logger.warn('[MQTT] Client not connected, skipping publish');
      return;
    }

    const message = typeof payload === 'string' ? payload : JSON.stringify(payload);
    this.client.publish(topic, message, options, (err) => {
      if (err) {
        Logger.error(`[MQTT] Failed to publish to ${topic}:`, err.message);
      }
    });
  }

  static subscribe(topic, callback) {
    if (!this.client || !this.client.connected) {
      Logger.warn('[MQTT] Client not connected, cannot subscribe');
      return;
    }

    this.client.subscribe(topic, { qos: 2 }, (err) => {
      if (err) {
        Logger.error(`[MQTT] Failed to subscribe to ${topic}:`, err.message);
      } else {
        Logger.log(`[MQTT] Subscribed to ${topic}`);
      }
    });

    this.client.on('message', (recvTopic, message) => {
      if (recvTopic === topic && callback) {
        try {
          callback(JSON.parse(message.toString()));
        } catch (e) {
          Logger.error('[MQTT] Failed to parse message:', e.message);
        }
      }
    });
  }
}

module.exports = MqttService;
