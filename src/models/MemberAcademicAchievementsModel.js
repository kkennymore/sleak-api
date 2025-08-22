const BaseModel = require("./../../core/base/BaseModel");
const MessageDispatcher = require(require('path').resolve(__dirname, "./../../core/app/MessageDispatcher"));
const Logger = require("../../core/app/Logger");

class MemberAcademicAchievementsModel extends BaseModel {
  constructor() {
    super();
    /** @type {string} Name of the table to perform operations on */
    this.tableName = 'memberAcademicAchievements';
    this.table(this.tableName);
  }

  async processMessage(message) {
    switch (message.action?.trim()) {
      case "insertData":
        try {
          if (!message.payload || typeof message.payload !== 'object') {
            throw new Error('Invalid data provided for insert');
          }
          const result = await this.insert(this.tableName, message.payload);
          return result;
        } catch (error) {
          Logger.error('Error inserting data:', error.message);
          return {errorStatus: false, message: `Error inserting data: ${error.message}`, data: []};
        }
      case "insertTransaction":
        try {
          if (!message.payload || typeof message.payload !== 'object') {
            throw new Error('Invalid data provided for transaction insert');
          }
          const result = await this.insertTransactionData(message.payload);
          return result;
        } catch (error) {
          Logger.error('Error inserting data using transaction:', error.message);
          return {errorStatus: false, message: `Error inserting data using transaction: ${error.message}`, data: []};
        }
      case "updateTransaction":
        try {
          if (!message.payload || typeof message.payload !== 'object') {
            throw new Error('Invalid data provided for transaction update');
          }
          const result = await this.updateTransactionData(message.payload);
          return result;
        } catch (error) {
          Logger.error('Error updating data using transaction:', error.message);
          return {errorStatus: false, message: `Error updating data using transaction:  ${error.message}`, data: []};
        }
      case "updateData":
        try {
          const {model, action, payload} = message; 
          if (!payload.payload || typeof payload.payload !== 'object') {
            throw new Error('Invalid data provided for update');
          }
          if (!payload.condition) {
            throw new Error('Update condition is required');
          }
          const result = await this.update(this.tableName, payload.payload, payload.condition, payload.params);
          return result;
        } catch (error) {
          Logger.error('Error updating data:', error.message);
          return {errorStatus: false, message: `Error updating data:  ${error.message}`, data: []};
        }
      case "deleteData":
        try {
          const {model, action, payload} = message; 
          if (!payload.condition) {
            throw new Error('Delete condition is required');
          }
          const result = await this.delete(this.tableName, payload.condition, payload.params);
          return result;
        } catch (error) {
          Logger.error('Error deleting data:', error.message);
          return {errorStatus: false, message: `Error deleting data:  ${error.message}`, data: []};
        }
      default:
        Logger.error(`[MemberAcademicAchievementsModel] Unknown action: ${message.action}`);
        return {errorStatus: false, message: `[MemberAcademicAchievementsModel] Unknown action:  ${message.action}`, data: []};
    }
  }

  async insertData(payload = {}) {
    return await MessageDispatcher.dispatch("MemberAcademicAchievementsModel", 'insertData', payload, 9);
  }

  async insertTransaction(payload = []) {
    return await MessageDispatcher.dispatch("MemberAcademicAchievementsModel", "insertTransaction", payload, 9);
  }

  async updateTransaction(payload = []){
    return await MessageDispatcher.dispatch("MemberAcademicAchievementsModel", "updateTransaction", payload, 8);
  }
  
  async updateData(payload = {}) {
    return await MessageDispatcher.dispatch("MemberAcademicAchievementsModel", 'updateData', payload, 9);
  }

  async deleteData(payload = {}) {
    return await MessageDispatcher.dispatch("MemberAcademicAchievementsModel", 'deleteData', payload, 9);
  }

  async fetchData({ data = {}, isAll = false, customCondition = "", customParams = [], isCache = true} = {}) {
    try {

      if (Object.keys(data).length === 0 && isAll === false && customCondition === "" && customParams.length < 1) {
        return this.select()
          .table(this.tableName)
          .get(`get_${this.tableName}`, isCache)
      }

      if (typeof data !== 'object' || data === null) {
        throw new Error('Invalid data provided. Expected a non-null object.');
      }

      const validFields = ['memAcaAcheiveId', 'userId'];
      const conditionClauses = [];
      const queryParams = [];

      for (const field of validFields) {
        const value = data[field];
        if (value !== undefined && value !== null) {
          conditionClauses.push(`${field} = ?`);
          queryParams.push(value);
        }
      }

      let condition, params;

      if (customCondition && customParams.length > 0) {
        condition = customCondition;
        params = customParams;
      } else if (conditionClauses.length > 0) {
        condition = conditionClauses.join(" OR ");
        params = queryParams;
      } else {
        return []; // No condition or filters, return empty
      }
      // fetch user data all
      if (isAll) return this.select().table(this.tableName).where(condition, params).get(`get_data_${this.tableName}`, isCache);
      // return user first data as object by destructuring
      const [result] = await this.select().table(this.tableName).where(condition, params).get(`get_datum_${this.tableName}`, isCache);
      return result;
    } catch (error) {
      Logger.error('Error in fetchData:', error.message);
      return {errorStatus: false, message: `Error in fetchData: ${error.message}`, data: []};
    }
  }

}

module.exports = MemberAcademicAchievementsModel;
