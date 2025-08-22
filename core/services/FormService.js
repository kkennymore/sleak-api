const FormsModel = require("../../src/models/FormsModel");
const Logger = require("../app/Logger");

class FormService {
  static async createForm({ ownerId, title, description, questions, settings }) {
    try {
      const formModel = new FormsModel();

      const payload = {
        ownerId,
        title,
        description,
        questions: JSON.stringify(questions),
        settings: JSON.stringify(settings),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const result = await formModel.insertData(payload);
      return { formId: result.insertId, ...payload };
    } catch (error) {
      Logger.error("FormService.createForm:", error.message);
      throw error;
    }
  }

  static async getFormById(formId) {
    try {
      const formModel = new FormsModel();
      const form = await formModel.fetchData({ data: { formId } });
      if (!form) return null;

      return {
        ...form,
        questions: JSON.parse(form.questions || "[]"),
        settings: JSON.parse(form.settings || "{}")
      };
    } catch (error) {
      Logger.error("FormService.getFormById:", error.message);
      throw error;
    }
  }

  static async updateForm(formId, updates) {
    try {
      const formModel = new FormsModel();

      const payload = {
        payload: {
          ...updates,
          updatedAt: new Date()
        },
        condition: "formId = ?",
        params: [formId]
      };

      await formModel.updateData({ payload });
      return this.getFormById(formId);
    } catch (error) {
      Logger.error("FormService.updateForm:", error.message);
      throw error;
    }
  }

  static async deleteForm(formId) {
    try {
      const formModel = new FormsModel();
      await formModel.deleteData({ condition: "formId = ?", params: [formId] });
      return true;
    } catch (error) {
      Logger.error("FormService.deleteForm:", error.message);
      throw error;
    }
  }
}

module.exports = FormService;
