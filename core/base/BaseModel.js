// models/BaseModel.js

const BaseDatabase = require("./BaseDatabase");
const RedisService = require("./../cache/RedisService");
const Logger = require("./../app/Logger");
const config = require('../../config/config');

class BaseModel {
  constructor() {
    this.db = new BaseDatabase();
    this.queryString = '';
    this.queryParams = [];
  }

  select(columns = ['*']) {
    const cols = Array.isArray(columns) ? columns.join(', ') : columns;
    this.queryString = `SELECT ${cols}`;
    return this;
  }

  distinct(columns = '*') {
    const cols = Array.isArray(columns) ? columns.join(', ') : columns;
    this.queryString = `SELECT DISTINCT ${cols}`;
    return this;
  }

  count(column = '*', alias = 'count') {
    this.queryString = `SELECT COUNT(${column}) AS ${alias}`;
    return this;
  }

  table(name) {
    if (!this.queryString.startsWith('SELECT')) {
      this.queryString = 'SELECT *';
    }
    this.queryString += ` FROM ${name}`;
    return this;
  }

  where(condition = "", params = []) {
    this.queryString += ` WHERE ${condition}`;
    this.queryParams.push(...params);
    return this;
  }

  orWhere(condition = "", params = []) {
    this.queryString += ` OR ${condition}`;
    this.queryParams.push(...params);
    return this;
  }

  whereIn(field, values = []) {
    if (!Array.isArray(values) || values.length === 0) return this;
    const placeholders = values.map(() => '?').join(', ');
    this.queryString += ` WHERE ${field} IN (${placeholders})`;
    this.queryParams.push(...values);
    return this;
  }

  whereNotIn(field, values = []) {
    if (!Array.isArray(values) || values.length === 0) return this;
    const placeholders = values.map(() => '?').join(', ');
    this.queryString += ` WHERE ${field} NOT IN (${placeholders})`;
    this.queryParams.push(...values);
    return this;
  }

  join(type, table, condition) {
    this.queryString += ` ${type.toUpperCase()} JOIN ${table} ON ${condition}`;
    return this;
  }

  groupBy(fields) {
    if (!fields) return this;
    const groupClause = Array.isArray(fields) ? fields.join(', ') : fields;
    this.queryString += ` GROUP BY ${groupClause}`;
    return this;
  }

  having(condition = "", params = []) {
    this.queryString += ` HAVING ${condition}`;
    this.queryParams.push(...params);
    return this;
  }

  orderBy(field, dir = 'ASC') {
    this.queryString += ` ORDER BY ${field} ${dir}`;
    return this;
  }

  limit(n) {
    this.queryString += ` LIMIT ${n}`;
    return this;
  }

  async get(cacheKey = null, isCache = true, ttl = 300) {
    try {
      if (cacheKey && config.activateCache && isCache) {
        const cached = await RedisService.get(cacheKey);
        if (cached && typeof cached === 'object' && Object.keys(cached).length > 0) return cached;
      }

      await this.db.connect();
      const result = await this.db.query(this.queryString, this.queryParams);
      await this.db.disconnect();

      if (cacheKey && config.activateCache && isCache) {
        await RedisService.set(cacheKey, result, ttl);
      }

      return result;
    } catch (err) {
      Logger.error('[BaseModel] get() failed:', err);
      return { errorStatus: false, message: "get failed", data: [err] };
    }
  }

  /**
   * first
   * Get the first record only
   */
  async first(cacheKey = null, isCache = true, ttl = 300) {
    this.limit(1);
    const result = await this.get(cacheKey, isCache, ttl);
    return Array.isArray(result) && result.length > 0 ? result[0] : null;
  }

  /**
   * pluck
   * Extract a single column from all rows
   */
  async pluck(column, cacheKey = null, isCache = true, ttl = 300) {
    const result = await this.get(cacheKey, isCache, ttl);
    if (!Array.isArray(result)) return [];
    return result.map(row => row[column]);
  }

  /**
   * exists
   * Check if any record exists for the query
   */
  async exists(cacheKey = null, isCache = true, ttl = 300) {
    const result = await this.limit(1).get(cacheKey, isCache, ttl);
    return Array.isArray(result) && result.length > 0;
  }

  async insert(table, data) {
    try {
      await this.db.connect();
      const keys = Object.keys(data);
      const values = Object.values(data);
      const placeholders = keys.map(() => '?').join(', ');
      const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
      const result = await this.db.query(sql, values);
      await this.db.disconnect();
      return result;
    } catch (err) {
      Logger.error('[BaseModel] insert() failed:', err);
      return { errorStatus: false, message: "Insert failed", data: [err] };
    }
  }

  async update(table, data, condition, params = []) {
    try {
      await this.db.connect();
      const sets = Object.keys(data).map(key => `${key} = ?`);
      const values = [...Object.values(data), ...params];
      const sql = `UPDATE ${table} SET ${sets.join(', ')} WHERE ${condition}`;
      const result = await this.db.query(sql, values);
      await this.db.disconnect();
      return result;
    } catch (err) {
      Logger.error('[BaseModel] update() failed:', err);
      return { errorStatus: false, message: "Update failed", data: [err] };
    }
  }

  async delete(table, condition, params = []) {
    try {
      await this.db.connect();
      const sql = `DELETE FROM ${table} WHERE ${condition}`;
      const result = await this.db.query(sql, params);
      await this.db.disconnect();
      return result;
    } catch (err) {
      Logger.error('[BaseModel] delete() failed:', err);
      return { errorStatus: false, message: "Deleting data failed", data: [err] };
    }
  }

  async raw(sql, params = []) {
    try {
      await this.db.connect();
      const result = await this.db.query(sql, params);
      await this.db.disconnect();
      return result;
    } catch (err) {
      Logger.error('[BaseModel] raw() failed:', err);
      return { errorStatus: false, message: "Raw query failed", data: [err] };
    }
  }

  /**
 * Increment a numeric field in the table for rows matching condition
 */
  async increment(table, field, value = 1, condition = '1', params = []) {
    const sql = `UPDATE ${table} SET ${field} = ${field} + ? WHERE ${condition}`;
    return this.raw(sql, [value, ...params]);
  }

  /**
   * Decrement a numeric field in the table for rows matching condition
   */
  async decrement(table, field, value = 1, condition = '1', params = []) {
    const sql = `UPDATE ${table} SET ${field} = ${field} - ? WHERE ${condition}`;
    return this.raw(sql, [value, ...params]);
  }

  /**
   * firstOrCreate
   * Return the first record matching whereData; create if not exists
   */
  async firstOrCreate(table, whereData = {}, createData = {}) {
    const whereKeys = Object.keys(whereData);
    const whereValues = Object.values(whereData);
    const whereClause = whereKeys.map(k => `${k} = ?`).join(' AND ');

    const existing = await this.select().table(table).where(whereClause, whereValues).first();
    if (existing) return existing;

    // Merge whereData with createData for full insert
    const insertData = { ...whereData, ...createData };
    await this.insert(table, insertData);
    return insertData;
  }

  /**
   * updateOrInsert
   * Update if record exists based on whereData, else insert new
   */
  async updateOrInsert(table, whereData = {}, updateData = {}) {
    const whereKeys = Object.keys(whereData);
    const whereValues = Object.values(whereData);
    const whereClause = whereKeys.map(k => `${k} = ?`).join(' AND ');

    const exists = await this.select().table(table).where(whereClause, whereValues).exists();
    if (exists) {
      return this.update(table, updateData, whereClause, whereValues);
    } else {
      const insertData = { ...whereData, ...updateData };
      return this.insert(table, insertData);
    }
  }

  async insertTransactionData(payload = []) {
    try {
      for (const row of payload) {
        const { table, data } = row;
        if (!table || !data || typeof data !== 'object') {
          throw new Error('Each item must have `table` and `data`');
        }
        const keys = Object.keys(data);
        const values = Object.values(data);
        const placeholders = keys.map(() => '?').join(', ');
        const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
        await this.transactionQuery(sql, values);
      }
      await this.commit();
      return { success: true, message: "Success" };
    } catch (err) {
      Logger.error("[BaseModel] Transaction failed:", err.message);
      return { errorStatus: false, message: "Transaction insertion failed", data: [err] };
    }
  }

  async updateTransactionData(payload = []) {
    try {
      for (const row of payload) {
        const { table, data, condition, params = [] } = row;

        if (!table || !data || typeof data !== 'object') {
          throw new Error('Each item must have `table` and `data`');
        }
        if (!condition || typeof condition !== 'string') {
          throw new Error('Each item must have a valid `condition` string');
        }

        const keys = Object.keys(data);
        const values = Object.values(data);
        const setClause = keys.map(key => `${key} = ?`).join(', ');

        const sqlParams = [...values, ...params];
        const sql = `UPDATE ${table} SET ${setClause} WHERE ${condition}`;

        await this.transactionQuery(sql, sqlParams);
      }
      await this.commit();
      return { success: true, message: "Update successful", data: [] };
    } catch (err) {
      Logger.error("[BaseModel] Update transaction failed:", err);
      return { errorStatus: false, message: "Update failed", data: [err] };
    }
  }

  async transactionQuery(sql, params = []) {
    if (!this.transactionQueries) {
      this.transactionQueries = [];
      try {
        await this.db.connect();
        await this.db.beginTransaction();
      } catch (err) {
        Logger.error('[BaseModel] transactionQuery() connection error:', err);
        throw err;
      }
    }
    this.transactionQueries.push({ sql, params });
    return this;
  }

  async commit() {
    try {
      for (const { sql, params } of this.transactionQueries) {
        await this.db.query(sql, params);
      }
      await this.db.commit();
      return true;
    } catch (err) {
      await this.db.rollback();
      Logger.error('[BaseModel] commit() failed:', err);
      throw err;
    } finally {
      await this.db.disconnect();
      this.transactionQueries = [];
    }
  }
}

module.exports = BaseModel;
