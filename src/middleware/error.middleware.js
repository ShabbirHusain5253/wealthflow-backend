const { StatusCodes } = require('http-status-codes');

const logger = require('../config/logger');
const AppError = require('../utils/app-error');

function notFoundHandler(req, res, _next) {
  return res.api(StatusCodes.NOT_FOUND, false, `Route ${req.originalUrl} not found`);
}

function errorHandler(error, _req, res, _next) {
  const statusCode = error instanceof AppError ? error.statusCode : StatusCodes.INTERNAL_SERVER_ERROR;
  const message = error.message || 'Internal server error';
  const details = error instanceof AppError ? error.details : null;

  if (statusCode >= 500) {
    logger.error(message, { stack: error.stack });
  } else {
    logger.warn(message, { details });
  }

  return res.api(statusCode, false, message, details);
}

module.exports = {
  notFoundHandler,
  errorHandler
};
