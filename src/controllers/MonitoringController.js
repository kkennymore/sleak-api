const fs = require('fs');
const path = require('path');
const readline = require('readline');
const client = require('prom-client');
const { BaseController } = require("./../../core");
const { ProductModel } = require("./../models");
const config = require('../../config/config');
const Logger = require('../../core/app/Logger');
const errors = require('../../config/errors/errors');
const util = require('util');
const readdir = util.promisify(fs.readdir);

class MonitoringController extends BaseController {
  constructor() {
    super();

    this.httpRequestDurationHistogram = new client.Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'code'],
      buckets: [0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5]
    });

    client.collectDefaultMetrics();
  }

  index = async (req, res) => {
    try {
      res.set('Content-Type', client.register.contentType);
      res.send(await client.register.metrics());
    } catch (err) {
      console.error('Failed to collect metrics:', err);
      res.status(500).send('Error collecting metrics');
    }
  }

  trackRequestMetrics(req, res, next) {
    const start = process.hrtime();

    res.on('finish', () => {
      const delta = process.hrtime(start);
      const durationInSec = delta[0] + delta[1] / 1e9;

      this.httpRequestDurationHistogram
        .labels(req.method, req.route?.path || req.path, res.statusCode)
        .observe(durationInSec);
    });

    next();
  }

  appLogs = async (req, res) => {
    try {
      const logsDir = path.resolve('logs');

      // Get all .log files in logsDir
      const files = (await readdir(logsDir))
        .filter(file => file.endsWith('.log'));

      const logs = [];
      const now = new Date();
      const twoDaysAgo = now.getTime() - (config.logs_time_to_expire * 24 * 60 * 60 * 1000); // 2 days in ms
      for (const file of files) {
        const filePath = path.join(logsDir, file);
        const fileStream = fs.createReadStream(filePath);

        const rl = readline.createInterface({
          input: fileStream,
          crlfDelay: Infinity
        });

        const recentLines = []; // store recent log lines for rewriting
        for await (const line of rl) {
          const match = line.match(/^\[(.+?)\] (\w+): (.+)$/);
          if (match) {
            const [, timestamp, level, message] = match;
            const logTime = new Date(timestamp).getTime();

            if (!isNaN(logTime) && logTime >= twoDaysAgo) {
              // Keep logs newer than 2 days
              recentLines.push(line);
              logs.push({
                file,
                timestamp: new Date(timestamp).toISOString(),
                level,
                message
              });
            }
          }
        }

        // Overwrite file with only recent logs
        fs.writeFileSync(filePath, recentLines.join('\n'), 'utf8');
      }

      // Sort logs by timestamp (latest first)
      logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      return res.status(errors.SUCCESS.code).json({
        status: true,
        message: errors.SUCCESS.message,
        data: logs,
      });

    } catch (err) {
      Logger.error('Failed to read logs:', err);
      return res.status(errors.INTERNAL_SERVER_ERROR.code).json({
        status: errors.INTERNAL_SERVER_ERROR.code,
        message: err.message,
        data: []
      });
    }
  };

  deleteLogFile = async (req, res) => {
    try {
      const { fileName } = req.body;

      if (!fileName) {
        return res.status(400).json({
          status: false,
          message: "File name is required",
        });
      }

      // Ensure file name ends with .log for safety
      if (!fileName.endsWith('.log')) {
        return res.status(400).json({
          status: false,
          message: "Invalid file type. Only .log files can be deleted.",
        });
      }

      const filePath = path.resolve('logs', fileName);

      // Check if file exists
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          status: false,
          message: `File ${fileName} not found in logs directory`,
        });
      }

      // Delete the file
      fs.unlinkSync(filePath);

      return res.status(200).json({
        status: true,
        message: `File ${fileName} deleted successfully`,
      });

    } catch (err) {
      Logger.error(`Failed to delete log file: ${err.message}`);
      return res.status(500).json({
        status: false,
        message: err.message,
      });
    }
  };
}

module.exports = new MonitoringController();
