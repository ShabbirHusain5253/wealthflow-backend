const morgan = require('morgan');
const winston = require('winston');

const config = require('./index');

const logger = winston.createLogger({
  level: config.logLevel,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'wealthflow-api' },
  transports: [new winston.transports.Console()]
});

const morganMiddleware = morgan('combined', {
  stream: {
    write: (message) => logger.info(message.trim())
  }
});

module.exports = logger;
module.exports.morganMiddleware = morganMiddleware;
