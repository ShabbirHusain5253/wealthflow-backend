const mongoose = require('mongoose');

const config = require('../config');
const logger = require('../config/logger');

async function connectDatabase() {
  // MongoDB is a good fit here because these user-scoped financial records and
  // append-only net worth snapshots are simple document workflows with minimal relational complexity.
  if (!config.mongodbUri) {
    throw new Error('MONGODB_URI is required');
  }

  await mongoose.connect(config.mongodbUri);
  logger.info('MongoDB connected successfully');
}

module.exports = connectDatabase;
