const {BaseController} = require("./../../core");
const {ProductModel} = require("./../models");
class DashboardController extends BaseController{
  async index(req, res) {
    res.apiResponse({ message: "Dashboard index" });
  }
}
module.exports = new DashboardController();