const {BaseController} = require("../../core");
const OfflineChatModel = require("../models/OfflineChatModel");

class OfflineChatController extends BaseController {
  send = async (req, res) => {
    const { senderId, receiverId, text } = req.body;
    const payload = { text, ts: Date.now(), senderId };

    const topic = `chat/${senderId}/${receiverId}`;
    MqttService.publish(topic, payload);

    await OfflineChatModel.storeMessage(senderId, receiverId, text);

    res.json({ success: true });
  };
}

module.exports = new OfflineChatController();
