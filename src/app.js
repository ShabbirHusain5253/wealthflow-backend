const express = require('express');
const { StatusCodes } = require('http-status-codes');

const { morganMiddleware } = require('./config/logger');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');
const { responseMiddleware } = require('./middleware/response.middleware');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morganMiddleware);
app.use(responseMiddleware);

app.get('/health', (_req, res) => {
  res.api(StatusCodes.OK, true, 'Service is healthy', {
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/v1', routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
