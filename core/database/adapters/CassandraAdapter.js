// adapters/CassandraAdapter.js

const cassandra = require('cassandra-driver');
const DatabaseAdapter = require("./DatabaseAdapter");
const Logger = require("./../../app/Logger");
const { parseDbError } = require('../../helpers/Util');

/**
 * CassandraAdapter extends the base DatabaseAdapter to provide
 * Cassandra-specific database interaction using cassandra-driver.
 */
class CassandraAdapter extends DatabaseAdapter {
  /**
   * @param {Object} config - Cassandra configuration object
   */
  constructor(config) {
    super(config);
    this.client = null;
  }

  /**
   * Initializes a Cassandra client connection.
   */
  async connect() {
    try {
      this.client = new cassandra.Client({
        contactPoints: this.config.hosts || [this.config.host || '127.0.0.1'],
        localDataCenter: this.config.dataCenter || 'datacenter1',
        keyspace: this.config.keyspace,
        credentials: {
          username: this.config.user,
          password: this.config.password,
        },
        pooling: {
          coreConnectionsPerHost: {
            [cassandra.types.distance.local]: this.config.connectionLimit || 2,
          },
        },
      });
      await this.client.connect();
    } catch (error) {
      Logger.error(`[CassandraAdapter] Error connecting to Cassandra: ${error.message}`);
      throw error;
    }
  }

  /**
   * Executes a CQL query with optional parameters.
   * @param {string} query - CQL query string
   * @param {Array} params - Parameters for the query
   * @returns {Promise<any>} Query result
   */
  async query(query, params = []) {
    if (!this.client) {
      throw new Error('Cassandra client not initialized. Call connect() first.');
    }

    try {
      const result = await this.client.execute(query, params, { prepare: true });
      return result.rows;
    } catch (error) {
      Logger.error(`[CassandraAdapter] Query error: ${error.message}`);
      throw parseDbError(error);
    }
  }

  /**
   * Cassandra does not support full ACID transactions.
   * These methods are implemented as no-ops for API compatibility.
   */
  async beginTransaction() {
    Logger.warn('[CassandraAdapter] Transactions are not supported in Cassandra.');
  }

  async commit() {
    Logger.warn('[CassandraAdapter] Transactions are not supported in Cassandra.');
  }

  async rollback() {
    Logger.warn('[CassandraAdapter] Transactions are not supported in Cassandra.');
  }

  /**
   * Gracefully closes the Cassandra connection.
   */
  async disconnect() {
    if (this.client) {
      await this.client.shutdown();
      this.client = null;
    }
  }
}

module.exports = CassandraAdapter;
