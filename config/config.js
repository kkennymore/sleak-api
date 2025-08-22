// config/app.config.js

const { envOrDefault } = require("../core/helpers/Util");
const queueData = require("./queueData");
const path = require('path');

module.exports = {
  // General Application Settings
  appName: envOrDefault(process.env.APP_NAME, 'OAAD BACKEND API'),
  port: Number(envOrDefault(process.env.SERVER_PORT, 3005)),
  JWT_SECRET: envOrDefault(process.env.JWT_SECRET, '4e5feb26f081391aefe6a4bd410aaa97e84f7425e54a26fb66264d59aa85c8c5003fa18ace5a50cb'),
  localhost: envOrDefault(process.env.LOCALHOST, 'localhost'),
  otp_expiration_time: envOrDefault(process.env.OTP_EXPIRATION_TIME, 20),
  refresh_token_expiration_time: envOrDefault(process.env.REFRESH_TOKEN_EXPIRATION_TIME, 7),
  login_session_token_expiration_time: envOrDefault(process.env.LOGIN_SECTION_TOKEN_EXPIRATION_TIME, 30),
  logs_time_to_expire: process.env.LOGS_DATA_TIME_EXPIRE,
  // Logging Options
  logErrors: envOrDefault(process.env.LOG_ERRORS, 'false') === 'true',
  logRequests: envOrDefault(process.env.LOG_REQUESTS, 'false') === 'true',
  showStackTrace: envOrDefault(process.env.ERROR_DISPLAY, 'false') === 'true',
  userDefaultPassword: envOrDefault(process.env.USER_DEFAULT_PASSWORD, "Euw5H"),
  // start caching data
  activateCache: envOrDefault(process.env.ACTIVATE_CACHE, 'false') === 'true',
  // Response Format
  returnFormat: envOrDefault(process.env.RESPONSE_DATA_FORMAT, 'json'),

  useSocket: envOrDefault(process.env.USE_SOCKET, 'false') === 'true',

  // mqtt
  mqtt:{
    url: envOrDefault(process.env.MQTT_BROKER_URL, "")
  },

  calls: {
    // Minimum number of accepted users before group call auto-starts
    minGroupParticipants: 2,
    // Time in seconds before unanswered invites auto-reject
    inviteTimeoutSeconds: 30,
    // seconds before auto-reject
    inviteTimeout: 30,
    // auto-start group call after X acceptances
    minParticipantsToStart: 2,
    media: {
      sfu: "mediasoup",
      rtcMinPort: 40000,
      rtcMaxPort: 49999,
      recordDir: "/var/recordings",
      enableRecording: true
    },
    enableRecording: true,
    recordDir: path.join(__dirname, "../storage/recordings"),
    mediaCodecs: [{ kind: "audio", mimeType: "audio/opus", clockRate: 48000, channels: 2 }, 
      { kind: "video", mimeType: "video/VP8", clockRate: 90000 }]
  },

  // Redis Configuration
  redis: {
    host: envOrDefault(process.env.REDIS_HOST, process.env.REDIS_HOST),
    port: Number(envOrDefault(process.env.REDIS_PORT, 6379)),
    ttl: Number(envOrDefault(process.env.REDIS_TTL, 60 * 5)),
    USE_REDIS: envOrDefault(process.env.USE_REDIS, 'true') === 'true'
  },
  // upstash server redis cache
  upstash: {
    url: envOrDefault(process.env.UPSTASH_REDIS_URL, "https://maximum-camel-8387.upstash.io"),
    token: envOrDefault(process.env.UPSTASH_REDIS_TOKEN, "ASDDAAIjcDFjNzBlOTg0MWFhN2I0N2YwYjRkMWE3YTFmZjc4OTk1MHAxMA"),
    use_upstash: envOrDefault(process.env.USE_UPSTASH_REDIS, 'true') === 'true'
  },

  // file cashe
  fileCache: {
    use_file_cache: envOrDefault(process.env.USE_FILEBASE_REDIS, 'true') === 'true',
    use_lru_cache: envOrDefault(process.env.USE_LRU_REDIS, 'true') === 'true'
  },
  // RabbitMQ Configuration
  rabbitmq: {
    host: envOrDefault(process.env.RABBITMQ_HOST, process.env.RABBITMQ_HOST),
    port: Number(envOrDefault(process.env.RABBITMQ_PORT, 5672)),
    user: envOrDefault(process.env.RABBITMQ_USER, 'guest'),
    password: envOrDefault(process.env.RABBITMQ_PASSWORD, 'guest'),
    admin_user: envOrDefault(process.env.RABBITMQ_USER, 'guest'),
    admin_password: envOrDefault(process.env.RABBITMQ_PASSWORD, 'guest'),
    con_name: process.env.RABBITMQ_CONTAINER,
    management_port: Number(envOrDefault(process.env.RABBITMQ_MANAGEMENT_PORT, 15672)),
    use_rabbit: envOrDefault(process.env.USE_RABBITMQ, 'true') === 'true',
    url: 'amqp://rabbitmq.default.svc.cluster.local',
    prefetch_count: 500,
    max_retries: 5,
    retry_delays_ms: [1000, 5000, 15000, 30000, 60000],
    queues: queueData
  },

  // Cron Scheduling Times
  crontime: {
    dlqConsumerTime: 50,
    rabbitConsumerTime: 50,
    userConsumerTime: 60
  },

  // Database Configuration
  db: {
    type: envOrDefault(process.env.DB_TYPE, 'mysql'),
    host: envOrDefault(process.env.DB_HOST, '127.0.0.1'),
    port: Number(envOrDefault(process.env.DB_PORT, 3306)),
    user: envOrDefault(process.env.DB_USER, 'kkennymore'),
    password: envOrDefault(process.env.DB_PASSWORD, 'Etiosa1987'),
    database: envOrDefault(process.env.DB_NAME, 'oaadsystem'),
    connectionLimit: Number(envOrDefault(process.env.DB_CONNECTION_LIMIT, 10)),
    keyspace: envOrDefault(process.env.DB_KEYSPACE, 'oaadsystem'),
    dataCenter: envOrDefault(process.env.DB_DATACENTER, 'datacenter1')
  },

  // Alerts & Notifications
  alerts: {
    slack_webhook_url: envOrDefault(process.env.SLACK_HOOK, 'https://hooks.slack.com/services/XXX/YYY/ZZZ'),
    smtp: {
      host: envOrDefault(process.env.SMTP_HOST, 'smtp.example.com'),
      port: Number(envOrDefault(process.env.SMTP_PORT, 587)),
      secure: envOrDefault(process.env.IS_SECURE, 'false') === 'true',
      user: envOrDefault(process.env.SMTP_USER, 'user@example.com'),
      pass: envOrDefault(process.env.SMTP_PASSWORD, 'password'),
      from: envOrDefault(process.env.SMTP_FROM, 'alerts@example.com'),
    }
  },

  // Centralized Error Codes
  errorCodes: {
    INVALID_CREDENTIALS: 'E001',
    USER_NOT_FOUND: 'E002',
    VALIDATION_FAILED: 'E003',
    UNKNOWN_ERROR: 'E999'
  }
};
