const { buildApiResponse } = require('../utils/api-response');

function responseMiddleware(_req, res, next) {
  res.api = (statusCode, success, message, data = null) => {
    return res.status(statusCode).json(buildApiResponse(success, message, data));
  };

  next();
}

module.exports = {
  responseMiddleware
};
