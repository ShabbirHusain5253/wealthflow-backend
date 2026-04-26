const { StatusCodes } = require('http-status-codes');

const AppError = require('../utils/app-error');

function validate(schema, property = 'body') {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      return next(
        new AppError(
          'Validation failed',
          StatusCodes.BAD_REQUEST,
          error.details.map((detail) => detail.message)
        )
      );
    }

    req[property] = value;
    return next();
  };
}

module.exports = validate;
