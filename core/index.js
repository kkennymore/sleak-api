module.exports = {
// base classes
  BaseModel: require('./base/BaseModel'),
  BaseController: require('./base/BaseController'),
  BaseDatabase: require('./base/BaseDatabase'),
  BaseView: require('./base/BaseView'),
// app class
  MessageDispatcher: require("./app/MessageDispatcher"),
  RabbitMQConnection: require("./app/RabbitMQConnection"),
//   services
  AlertService: require("./services/AlertService"),
  QueueMetricsService: require("./services/QueueMetricsService"),
  RabbitMQService: require("./services/RabbitMQService"),
// cache database
  RedisService: require("./cache/RedisService"),
// dbms
  DatabaseFactory: require("./database/DatabaseFactory"),
  DatabaseAdapter: require("./database/adapters/DatabaseAdapter"),
  MySQLAdapter: require("./database/adapters/MySQLAdapter"),
  BaseRTCService: require('./base/BaseRTCService'),
  AuthService: require('./services/AuthService'),
  CallGateway: require('./services/CallGateway'),
  CallMediaGateway: require('./services/CallMediaGateway'),
  CallService: require('./services/CallService'),
  FFmpegRecorder: require('./media/FFmpegRecorder'),
  // utility functions
  Utils: require("./helpers/Util")
};
