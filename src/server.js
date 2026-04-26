const app = require('./app');
const config = require('./config');
const logger = require('./config/logger');
const connectDatabase = require('./database/mongo');

async function bootstrap() {
  await connectDatabase();

  app.listen(config.port, () => {
    logger.info(`Server started on port ${config.port} in ${config.nodeEnv} mode`);
  });
}

bootstrap().catch((error) => {
  logger.error('Failed to start server', { error: error.message, stack: error.stack });
  process.exit(1);
});
