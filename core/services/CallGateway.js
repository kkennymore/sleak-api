/**
 * @file CallGateway - WebSocket Gateway for call events
 * Location: core/services/CallGateway.js
 */
const WebSocket = require("ws");
const jwt = require("jsonwebtoken");
const config = require("./../../config/config");
const Logger = require("./../app/Logger");
const RedisService = require("./../cache/RedisService");
const RabbitMQService = require("./../services/RabbitMQService");

class CallGateway {
  constructor() {
    this.wss = null;
    this.clients = new Map(); // userId -> ws
  }

  /**
   * Initialize WebSocket server
   * @param {http.Server} server
   */
  init(server) {
    this.wss = new WebSocket.Server({ server, path: "/ws/calls" });

    this.wss.on("connection", (ws, req) => {
      const token = new URLSearchParams(req.url.split("?")[1]).get("token");
      if (!token) {
        ws.close(4001, "No auth token");
        return;
      }

      try {
        const user = jwt.verify(token, config.jwt.secret);
        ws.user = user;
        this.clients.set(user.userId, ws);
        Logger.log(`[CallGateway] User connected: ${user.userId}`);

        ws.on("message", (msg) => this.handleMessage(ws, msg));
        ws.on("close", () => {
          Logger.log(`[CallGateway] User disconnected: ${user.userId}`);
          this.clients.delete(user.userId);
        });
      } catch (err) {
        Logger.error("[CallGateway] Invalid token:", err.message);
        ws.close(4002, "Invalid token");
      }
    });

    Logger.log(`[CallGateway] Listening for WebSocket connections on /ws/calls`);
  }

  /**
   * Handle incoming WS messages (if needed for client actions)
   */
  async handleMessage(ws, msg) {
    try {
      const data = JSON.parse(msg);
      Logger.log(`[CallGateway] Incoming WS message from ${ws.user.userId}:`, data);
      // Optional: handle client-driven events here
    } catch (err) {
      Logger.error("[CallGateway] Invalid WS message:", err.message);
    }
  }

  /**
   * Send an event to a specific user
   */
  sendToUser(userId, event, payload) {
    const client = this.clients.get(userId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ event, payload }));
    }
  }

  /**
   * Broadcast event to all participants
   */
  broadcastToUsers(userIds = [], event, payload) {
    userIds.forEach((uid) => this.sendToUser(uid, event, payload));
  }

  /**
   * Publish event for cross-instance delivery
   */
  async publishEvent(event, payload) {
    await RabbitMQService.sendMessage({
      model: "CallGateway",
      action: event,
      payload
    });
  }

  /**
   * Deliver call events to both WebSocket & cross-instance
   */
  async dispatchCallEvent(userIds, event, payload) {
    // Send locally
    this.broadcastToUsers(userIds, event, payload);
    // Publish for other instances
    await this.publishEvent(event, { userIds, ...payload });
  }
}

module.exports = new CallGateway();
