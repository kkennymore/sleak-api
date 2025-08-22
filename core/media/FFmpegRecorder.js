const { spawn } = require("child_process");
const path = require("path");
const Logger = require("../app/Logger");

class FFmpegRecorder {
    constructor() {
        this.processes = new Map(); // callId -> ffmpeg process
    }

    /**
     * Start recording a mediasoup consumer RTP stream
     */
    start(callId, consumer, kind, filePrefix) {
        const fileName = `${filePrefix}-${kind}-${Date.now()}.webm`;
        const filePath = path.join(Config.calls.recordDir, fileName);

        const rtpParameters = consumer.rtpParameters;
        const codec = rtpParameters.codecs[0].mimeType.toLowerCase();

        // Build FFmpeg args for direct RTP recording
        const args = [
            "-protocol_whitelist", "file,udp,rtp",
            "-fflags", "+genpts",
            "-i", `rtp://${consumer.rtpParameters.encodings[0].ssrc}`, // We'll map from transport below
            "-c", "copy",
            filePath
        ];

        Logger.log(`[FFmpegRecorder] Starting recording for ${callId} ${kind} -> ${filePath}`);
        const ffmpeg = spawn("ffmpeg", args);

        ffmpeg.stdout.on("data", data => Logger.log(`[FFmpeg] ${data}`));
        ffmpeg.stderr.on("data", data => Logger.error(`[FFmpeg] ${data}`));

        ffmpeg.on("close", code => {
            Logger.log(`[FFmpegRecorder] Recording for ${callId} ${kind} stopped with code ${code}`);
        });

        if (!this.processes.has(callId)) {
            this.processes.set(callId, []);
        }
        this.processes.get(callId).push({ kind, filePath, proc: ffmpeg });

        return filePath;
    }

    /**
     * Stop all recordings for a call
     */
    stop(callId) {
        if (this.processes.has(callId)) {
            for (const rec of this.processes.get(callId)) {
                rec.proc.kill("SIGINT");
            }
            this.processes.delete(callId);
        }
    }
}

module.exports = new FFmpegRecorder();
