/**
 * @module core/Logger
 * @description
 * Provides logging functionality for both error and informational HTTP request logs.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const config = require('../../config/config');


const logsDir = path.join(__dirname, '../../logs');
const errorLogPath = path.join(logsDir, 'app.log');
const infoLogPath = path.join(logsDir, 'info.log');
const cronLogPath = path.join(logsDir, 'cron.log');
const warnPath = path.join(logsDir, 'warn.log');
const errorPath = path.join(logsDir, 'error.log');

function ensureLogDir() {
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir);
  }
}

function log(message, message2 = '') {
  if (!config.logErrors) return;
  const logMessage = `[${new Date().toISOString()}] LOGING: ${message} ${message2}\n`;
  ensureLogDir();
  fs.appendFileSync(errorLogPath, logMessage, 'utf8');
}

function cronLog(message, message2 = '') {
  if (!config.logErrors) return;
  const logMessage = `[${new Date().toISOString()}] CRON ERROR: ${message} ${message2}\n`;
  ensureLogDir();
  fs.appendFileSync(cronLogPath, logMessage, 'utf8');
}

function warn(message, message2 = '') {
  if (!config.logErrors) return;
  const logMessage = `[${new Date().toISOString()}] WARNING: ${message} ${message2}\n`;
  ensureLogDir();
  fs.appendFileSync(warnPath, logMessage, 'utf8');
}

function error(message, message2 = '') {
  if (!config.logErrors) return;
  const logMessage = `[${new Date().toISOString()}] ERROR: ${message} ${message2}\n`;
  ensureLogDir();
  fs.appendFileSync(errorPath, logMessage, 'utf8');
}

function info(req, res, next) {
  if (!config.logRequests) return next();

  ensureLogDir();

  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  const method = req.method;
  const originalUrl = req.originalUrl;
  const fullUrl = `${req.protocol}://${req.get('host')}${req.originalUrl}`;
  const agent = req.headers['user-agent'];
  const timestamp = new Date().toISOString();

  https.get(`https://ip-api.com/json/${ip}?fields=country,regionName,city`, (resp) => {
    let data = '';
    resp.on('data', (chunk) => { data += chunk; });
    resp.on('end', () => {
      try {
        const geo = JSON.parse(data);
        const location = `${geo.city || 'Unknown'}, ${geo.regionName || ''}, ${geo.country || ''}`;
        const logMessage = `[${timestamp}] ${method} ${originalUrl} | Page: ${fullUrl} | IP: ${ip} | Location: ${location} | Agent: ${agent}\n`;
        fs.appendFileSync(infoLogPath, logMessage, 'utf8');
      } catch {
        const fallback = `[${timestamp}] ${method} ${originalUrl} | Page: ${fullUrl} | IP: ${ip} | Location: Unavailable | Agent: ${agent}\n`;
        fs.appendFileSync(infoLogPath, fallback, 'utf8');
      }
    });
  }).on('error', () => {
    const fallback = `[${timestamp}] ${method} ${originalUrl} | Page: ${fullUrl} | IP: ${ip} | Location: Unavailable | Agent: ${agent}\n`;
    fs.appendFileSync(infoLogPath, fallback, 'utf8');
  });

  next();
}

// ✅ Export logger as an object
module.exports = {
  log,
  info,
  cronLog,
  warn,
  error,
};
