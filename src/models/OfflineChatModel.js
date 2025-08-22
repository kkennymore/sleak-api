const BaseModel = require("../../core/base/BaseModel");

class OfflineChatModel extends BaseModel {
  constructor() {
    super();
    this.table("offline_messages");
  }

  async storeMessage(sender, receiver, message) {
    return await this.insert("offline_messages", {
      sender,
      receiver,
      message,
      timestamp: new Date()
    });
  }

  async fetchMessagesBetween(user1, user2) {
    return await this.select()
      .table("offline_messages")
      .where(
        "(sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)",
        [user1, user2, user2, user1]
      )
      .get();
  }
}

module.exports = new OfflineChatModel();
