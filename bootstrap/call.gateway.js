/**
 * @file Call WebSocket Gateway
 * Location: bootstrap/call.gateway.js
 */
const WebSocket = require("ws");
const config = require("../config/config");
const Logger = require("../core/app/Logger");

let wss = null;
const clients = new Map(); // userId -> ws connection

/**
 * Initialize the WebSocket server
 */
module.exports = function initCallGateway(server) {
  if (!config.useSocket) {
    Logger.warn("[CallGateway] Sockets disabled via config.useSocket");
    return;
  }

  wss = new WebSocket.Server({ server });
  Logger.log("[CallGateway] WebSocket server started");

  wss.on("connection", (ws, req) => {
    try {
      const urlParams = new URLSearchParams(req.url.replace(/^.*\?/, ""));
      const userId = urlParams.get("userId");

      if (!userId) {
        Logger.warn("[CallGateway] Connection rejected: Missing userId");
        ws.close();
        return;
      }

      clients.set(userId, ws);
      Logger.log(`[CallGateway] User ${userId} connected`);

      ws.on("close", () => {
        clients.delete(userId);
        Logger.log(`[CallGateway] User ${userId} disconnected`);
      });

      ws.on("error", (err) => {
        Logger.error(`[CallGateway] WebSocket error for ${userId}:`, err);
      });
    } catch (err) {
      Logger.error("[CallGateway] Error handling connection:", err);
      ws.close();
    }
  });
};

/**
 * Dispatch a call event directly to a list of recipients (from CallService)
 */
module.exports.dispatchCallEvent = function (recipients, action, payload) {
  const event = { model: "calls", action, payload };
  recipients.forEach((userId) => {
    const ws = clients.get(userId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(event));
      } catch (err) {
        Logger.error(`[CallGateway] Failed to send to ${userId}:`, err);
      }
    }
  });
};

/**
 * Broadcast a call event (from RabbitMQ or CallEventBus)
 */
module.exports.broadcastCallEvent = function (event) {
  // Event should be in the form { model, action, payload }
  if (!event || !event.payload) {
    Logger.warn("[CallGateway] Ignoring invalid event:", event);
    return;
  }

  const { payload } = event;

  // Determine recipients
  let recipients = [];
  if (Array.isArray(payload.participants)) {
    recipients = payload.participants;
  } else if (payload.receiverId) {
    recipients = [payload.receiverId];
  }

  recipients.forEach((userId) => {
    const ws = clients.get(userId);
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(event));
      } catch (err) {
        Logger.error(`[CallGateway] Failed to send to ${userId}:`, err);
      }
    }
  });
};
