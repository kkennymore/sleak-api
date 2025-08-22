/**
 * @file Entry point for the Express application.
 * Initializes middlewares, routes, monitoring, Swagger documentation, and optional WebSocket Call Gateway.
 */
require('./core/app/EnvLoader')();
const express = require('express');
const app = express();

const Logger = require('./core/app/Logger');
const config = require('./config/config');
const MonitoringController = require('./src/controllers/MonitoringController');
const {
  cors,
  limiter,
  responseFormatter,
  errorHandler
} = require('./src/middlewares');

// increase express body file size to 5GB
app.use(express.json({ limit: '5000mb' }));
// Express parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Monitoring
app.use(MonitoringController.trackRequestMetrics.bind(MonitoringController));

// Swagger docs
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// App routes
require('./routes/app.routes')(app);

// Core middlewares
app.use(cors);
app.use(limiter);
app.use(responseFormatter);
app.use(errorHandler);

// Start server
const server = app.listen(config.port, async () => {
  Logger.log(`✅ ${config.appName} started on port ${Number(config.port)}`);

  // Bootstrap everything (modular return)
  try {
    const io = String(config.useSocket).toLowerCase() === 'true' ? server : null;

    const {
      startBackgroundJobs
    } = await require('./bootstrap/autoload')(io);

    Logger.log("✅ Application bootstrap completed.");

    // Start background jobs (RabbitMQ)
    if (String(config.rabbitmq.use_rabbit).toLowerCase() === 'true') {
      startBackgroundJobs();
    }

  } catch (err) {
    Logger.error("❌ Application failed during bootstrap:", err);
    process.exit(1);
  }
});

module.exports = app;
