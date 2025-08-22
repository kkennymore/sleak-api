/**
 * @file CallModel for MySQL call logs
 * @folder src/models/
 */
const BaseModel = require('../../core/base/BaseModel');

class CallModel extends BaseModel {
    constructor() {
        super();
        this.table = 'calls';
    }

    async fetchData(data = {}, isAll = false) {
        let query = this.select().table(this.table);
        const params = [];

        if (data.callId) {
            query = query.where('call_id = ?', [data.callId]);
        }
        if (data.userId) {
            query = query.where('(caller_id = ? OR callee_id = ?)', [data.userId, data.userId]);
        }

        return await query.get(null, isAll ? 0 : 1);
    }

    async insertData(data) {
        return await this.insert(this.table, data);
    }

    async updateData(data, condition, params) {
        return await this.update(this.table, data, condition, params);
    }

    async deleteData(condition, params) {
        return await this.delete(this.table, condition, params);
    }
}

module.exports = CallModel;
