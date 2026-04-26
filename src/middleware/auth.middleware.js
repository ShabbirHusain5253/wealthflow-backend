const { StatusCodes } = require('http-status-codes');
const jwt = require('jsonwebtoken');

const config = require('../config');
const UserRepository = require('../repositories/user.repository');
const AppError = require('../utils/app-error');

async function authMiddleware(req, _res, next) {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith('Bearer ')) {
    return next(new AppError('Authorization token is required', StatusCodes.UNAUTHORIZED));
  }

  const token = authorization.split(' ')[1];

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const user = await UserRepository.findById(decoded.sub);

    if (!user) {
      return next(new AppError('User not found', StatusCodes.UNAUTHORIZED));
    }

    req.user = user;
    return next();
  } catch (_error) {
    return next(new AppError('Invalid or expired token', StatusCodes.UNAUTHORIZED));
  }
}

module.exports = authMiddleware;
