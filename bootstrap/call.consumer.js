/**
 * @file Call Event Consumer
 * Location: bootstrap/call.consumer.js
 *
 * Listens for call events from RabbitMQ or falls back to in-process event bus,
 * then broadcasts them to WebSocket clients via CallGateway.
 */
const config = require("../config/config");
const Logger = require("../core/app/Logger");
const RabbitMQService = require("../core/services/RabbitMQService");
const CallGateway = require("./call.gateway");

// Fallback Event Emitter for non-RabbitMQ mode
const EventEmitter = require("events");
const CallEventBus = new EventEmitter();

// Export event bus so services can emit events directly when RabbitMQ is disabled
module.exports.CallEventBus = CallEventBus;

module.exports = async function startCallConsumer() {
  // If RabbitMQ is disabled, use in-process event bus
  if (String(config.rabbitmq?.use_rabbit).toLowerCase() !== "true") {
    Logger.warn("[CallConsumer] RabbitMQ is disabled. Using in-process CallEventBus...");

    // Listen for events from services directly
    CallEventBus.on("callEvent", (message) => {
      try {
        Logger.log(`[CallConsumer] [Fallback] Event received:`, message);
        CallGateway.broadcastCallEvent(message);
      } catch (err) {
        Logger.error("[CallConsumer] [Fallback] Error processing call event:", err);
      }
    });

    Logger.log("[CallConsumer] Fallback listener active (no RabbitMQ).");
    return;
  }

  // RabbitMQ mode
  try {
    Logger.log("[CallConsumer] Starting call event consumer with RabbitMQ...");

    await RabbitMQService.consumeMessages("calls", async (message) => {
      try {
        Logger.log(`[CallConsumer] Event received:`, message);
        CallGateway.broadcastCallEvent(message);
      } catch (err) {
        Logger.error("[CallConsumer] Error processing call event:", err);
      }
    });

    Logger.log("[CallConsumer] Listening for 'calls' events via RabbitMQ...");

  } catch (error) {
    Logger.error("[CallConsumer] Failed to start consumer:", error);
  }
};
