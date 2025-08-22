/**
 * @file bootstrap/media.server.js
 * @description Mediasoup SFU server for real-time calls + manual FFmpeg recording.
 */
const mediasoup = require("mediasoup");
const { spawn } = require("child_process");
const os = require("os");
const path = require("path");
const Logger = require("../core/app/Logger");
const config = require("./../config/config");

const {
    media: { rtcMinPort, rtcMaxPort, recordDir, mediaCodecs }
} = config.calls;

// ====== STATE ====== //
const workers = [];
const activeRouters = new Map();       // callId -> mediasoup.Router
const activeProducers = new Map();     // callId -> { userId -> [Producer] }
const activeConsumers = new Map();     // callId -> [Consumer]
const activeTransports = new Map();    // callId -> Map(userId -> { send, recv })
const activeRecordings = new Map();    // callId -> { process, filePath }

// ====== WORKERS ====== //
async function createWorkers() {
    const numWorkers = Math.min(os.cpus().length, 4);
    for (let i = 0; i < numWorkers; i++) {
        const worker = await mediasoup.createWorker({
            rtcMinPort,
            rtcMaxPort,
            logLevel: "warn",
            logTags: ["info", "ice", "dtls", "rtp", "srtp", "rtcp"]
        });

        worker.on("died", () => {
            Logger.error(`[Mediasoup] Worker died — exiting.`);
            process.exit(1);
        });

        workers.push(worker);
    }
    Logger.log(`[Mediasoup] ${workers.length} workers started`);
}

function getWorker() {
    if (workers.length === 0) throw new Error("No mediasoup workers available");
    return workers[Math.floor(Math.random() * workers.length)];
}

// ====== ROUTERS ====== //
async function createRouter({ mediaCodecs: codecs = mediaCodecs, callId }) {
    if (!callId) throw new Error("callId is required for router creation");

    const worker = getWorker();
    const router = await worker.createRouter({ mediaCodecs: codecs });

    activeRouters.set(callId, router);
    Logger.log(`[Mediasoup] Router created for call ${callId} (id: ${router.id})`);
    return router;
}

function getRouter(callId) {
    return activeRouters.get(callId) || null;
}

async function closeRouter(callId) {
    await _cleanupCallResources(callId);
}

// ====== RECORDING ====== //
async function startRecording(callId, producer, kind, filePath) {
    if (!callId || !producer) throw new Error("callId and producer are required for recording");

    Logger.log(`[MediaServer] Starting ${kind} recording for call ${callId} -> ${filePath}`);

    const router = getRouter(callId);
    if (!router) throw new Error(`Router not found for call ${callId}`);

    const plainTransport = await router.createPlainTransport({
        listenIp: { ip: "127.0.0.1" },
        rtcpMux: true,
        comedia: true
    });

    await plainTransport.connect({ ip: "127.0.0.1", port: 5004 });

    const consumer = await plainTransport.consume({
        producerId: producer.id,
        rtpCapabilities: router.rtpCapabilities,
        paused: false
    });

    // Track consumers
    activeConsumers.set(callId, [...(activeConsumers.get(callId) || []), consumer]);

    const ffmpegArgs = [
        "-protocol_whitelist", "file,udp,rtp",
        "-f", "rtp",
        "-i", `rtp://127.0.0.1:5004`,
        "-c", "copy",
        filePath
    ];

    const ffmpegProcess = spawn("ffmpeg", ffmpegArgs);

    ffmpegProcess.stderr.on("data", data => Logger.log(`[FFmpeg] ${data}`));
    ffmpegProcess.on("exit", code => Logger.log(`[FFmpeg] process exited with code ${code}`));

    activeRecordings.set(callId, { process: ffmpegProcess, filePath });
}

async function stopRecording(callId) {
    const rec = activeRecordings.get(callId);
    if (rec) {
        Logger.log(`[MediaServer] Stopping recording for call ${callId}`);
        try {
            rec.process.kill("SIGINT");
        } catch (err) {
            Logger.error(`[MediaServer] Failed to stop FFmpeg: ${err.message}`);
        }
        activeRecordings.delete(callId);
    }
}

// ====== CLEANUP ====== //
async function _cleanupCallResources(callId) {
    if (!callId) return;

    Logger.log(`[MediaServer] Cleaning up resources for call ${callId}...`);

    // 🎯 Stop recording first
    try {
        await stopRecording(callId);
    } catch (err) {
        Logger.error(`[MediaServer] Error stopping recording for call ${callId}: ${err.message}`);
    }

    // 🎯 Close consumers
    if (activeConsumers.has(callId)) {
        for (const consumer of activeConsumers.get(callId)) {
            try {
                await consumer.close();
            } catch (err) {
                Logger.error(`[MediaServer] Error closing consumer for call ${callId}: ${err.message}`);
            }
        }
        activeConsumers.delete(callId);
    }

    // 🎯 Close transports
    if (activeTransports.has(callId)) {
        for (const transportSet of activeTransports.get(callId).values()) {
            for (const transport of Object.values(transportSet)) {
                try {
                    await transport.close();
                } catch (err) {
                    Logger.error(`[MediaServer] Error closing transport for call ${callId}: ${err.message}`);
                }
            }
        }
        activeTransports.delete(callId);
    }

    // 🎯 Close router
    if (activeRouters.has(callId)) {
        try {
            await activeRouters.get(callId).close();
            Logger.log(`[MediaServer] Router closed for call ${callId}`);
        } catch (err) {
            Logger.error(`[MediaServer] Error closing router for call ${callId}: ${err.message}`);
        }
        activeRouters.delete(callId);
    }

    Logger.log(`[MediaServer] Cleanup complete for call ${callId}`);
}


// ====== EXPORTS ====== //
module.exports = {
    createWorkers,
    createRouter,
    getRouter,
    closeRouter,
    startRecording,
    stopRecording,
    activeRouters,
    activeProducers,
    activeConsumers,
    activeTransports,
    _cleanupCallResources
};
