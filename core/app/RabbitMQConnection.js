const amqp = require('amqplib');
const axios = require('axios');
const config = require('./../../config/config');
const Logger = require("./../app/Logger");

class RabbitMQConnection {
  constructor() {
    this.connection = null;
    this.channels = new Map();
    this.ensureUserLock = false;
  }

  async initConnection(maxAttempts = 10) {
    if (this.connection && !this.connection.connection?.stream?.destroyed) return;

    const {
      user,
      password,
      host,
      port,
      management_port = 15672,
      admin_user = 'admin',
      admin_password = 'admin123'
    } = config.rabbitmq;

    const amqpUrl = `amqp://${user}:${password}@${host}:${port}`;
    Logger.log(`[RabbitMQConnection] Connecting to ${amqpUrl.replace(password, '****')}`);

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        Logger.log(`[RabbitMQConnection] Attempt ${attempt}: Ensuring user and connecting...`);

        await this.ensureUserExists({
          user,
          password,
          host,
          management_port,
          adminUser: admin_user,
          adminPass: admin_password
        });

        this.connection = await amqp.connect(amqpUrl);

        this.connection.on('error', (err) => {
          Logger.error('[RabbitMQConnection] Connection error:', err.message);
          this.cleanup();
        });

        this.connection.on('close', () => {
          Logger.warn('[RabbitMQConnection] Connection closed.');
          this.cleanup();
        });

        Logger.log('[RabbitMQConnection] Connected to RabbitMQ successfully.');
        return;
      } catch (err) {
        Logger.error(`[RabbitMQConnection] Connection attempt ${attempt} failed:\n`, err.message);
        if (attempt === maxAttempts) throw err;
        await new Promise(res => setTimeout(res, 1000 * attempt));
      }
    }
  }

  async ensureUserExists({ user, password, host, management_port, adminUser, adminPass }) {
    if (this.ensureUserLock) return;
    this.ensureUserLock = true;

    const baseUrl = `http://${host}:${management_port}/api`;
    const userUrl = `${baseUrl}/users/${encodeURIComponent(user)}`;
    const permissionsUrl = `${baseUrl}/permissions/%2F/${encodeURIComponent(user)}`;

    try {
      let userExists = false;

      try {
        const { data } = await axios.get(userUrl, {
          auth: { username: adminUser, password: adminPass },
          timeout: 3000
        });

        userExists = true;

        if (!data.tags.includes('administrator')) {
          Logger.log(`[RabbitMQConnection] User "${user}" exists but not admin. Recreating...`);
          await axios.delete(userUrl, {
            auth: { username: adminUser, password: adminPass },
            timeout: 3000
          });
          userExists = false;
        } else {
          Logger.log(`[RabbitMQConnection] User "${user}" already exists with admin privileges.`);
        }
      } catch (err) {
        if (err.response?.status === 404) {
          Logger.log(`[RabbitMQConnection] User "${user}" does not exist. Will create.`);
        } else if (err.response?.status === 401) {
          throw new Error(`[RabbitMQConnection] Unauthorized. Invalid admin credentials (${adminUser}).`);
        } else {
          throw new Error(`[RabbitMQConnection] Failed to check user "${user}": ${err.message}`);
        }
      }

      if (!userExists) {
        await axios.put(userUrl, {
          password,
          tags: 'administrator'
        }, {
          auth: { username: adminUser, password: adminPass },
          timeout: 3000
        });

        Logger.log(`[RabbitMQConnection] Created user "${user}" with admin rights.`);
      }

      await axios.put(permissionsUrl, {
        configure: '.*',
        write: '.*',
        read: '.*'
      }, {
        auth: { username: adminUser, password: adminPass },
        timeout: 3000
      });

      Logger.log(`[RabbitMQConnection] Permissions configured for user "${user}".`);
    } catch (err) {
      Logger.error(`[RabbitMQConnection] ensureUserExists failed:\n`, err.message || err);
      throw err;
    } finally {
      this.ensureUserLock = false;
    }
  }

  async getChannel(mode = 'default') {
    await this.initConnection();

    if (this.channels.has(mode)) {
      const ch = this.channels.get(mode);
      if (ch?.connection?.stream?.writable) return ch;
    }

    const channel = mode === 'confirm'
      ? await this.connection.createConfirmChannel()
      : await this.connection.createChannel();

    channel.on('error', (err) => {
      Logger.error(`[RabbitMQConnection] Channel error (${mode}):`, err.message);
      this.channels.delete(mode);
    });

    channel.on('close', () => {
      Logger.warn(`[RabbitMQConnection] Channel closed (${mode}).`);
      this.channels.delete(mode);
    });

    this.channels.set(mode, channel);
    return channel;
  }

  async close() {
    for (const [mode, ch] of this.channels) {
      try {
        await ch.close();
      } catch (err) {
        Logger.warn(`[RabbitMQConnection] Failed to close channel (${mode}):`, err.message);
      }
    }

    if (this.connection) {
      try {
        await this.connection.close();
      } catch (err) {
        Logger.warn('[RabbitMQConnection] Failed to close connection:', err.message);
      }
    }

    this.cleanup();
  }

  cleanup() {
    this.channels.clear();
    this.connection = null;
    this.ensureUserLock = false;
  }
}

module.exports = new RabbitMQConnection();
