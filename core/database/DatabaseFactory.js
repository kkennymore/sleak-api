// core/db/getDatabaseAdapter.js
/**
 * Returns a database adapter instance based on the configured database type.
 * Currently supports only MySQL.
 *
 * @returns {Object} Database adapter instance
 * @throws {Error} If the configured database type is unsupported
 */
const MySQLAdapter = require("../../core/database/adapters/MySQLAdapter");
const config = require('../../config/config'); // Adjust based on your structure
const PostgresAdapter = require("./adapters/PostgresSQLAdapter");
const MongoDBAdapter = require("./adapters/MongoDBAdapter");
const CassandraAdapter = require("./adapters/CassandraAdapter");


function getDatabaseAdapter() {
  const dbType = config.db.type.toLowerCase();
  switch (dbType) {
    case 'mysql':
      return new MySQLAdapter(config.db);
    case 'postgres':
      return new PostgresAdapter(config.db);
    case 'mongodb':
      return new MongoDBAdapter(config.db);
    case 'cassandra':
      return new CassandraAdapter(config.db);
    default:
      throw new Error(`Unsupported DB_TYPE: ${config.db.type}`);
  }
}

module.exports = getDatabaseAdapter;
