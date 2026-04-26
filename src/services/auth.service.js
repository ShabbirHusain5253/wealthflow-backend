const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { StatusCodes } = require('http-status-codes');

const config = require('../config');
const logger = require('../config/logger');
const UserRepository = require('../repositories/user.repository');
const { seedUserFinancialData } = require('./seed.service');
const AppError = require('../utils/app-error');

class AuthService {
  static async register({ email, password }) {
    const existingUser = await UserRepository.findByEmail(email);

    if (existingUser) {
      throw new AppError('Email already registered', StatusCodes.CONFLICT);
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await UserRepository.create({ email, passwordHash });

    try {
      await seedUserFinancialData(user._id);
    } catch (error) {
      logger.error('Failed to seed financial data for new user', {
        userId: user.id,
        error
      });
    }

    const token = this.generateToken(user);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt
      }
    };
  }

  static async login({ email, password }) {
    const user = await UserRepository.findByEmail(email);

    if (!user) {
      throw new AppError('Invalid credentials', StatusCodes.UNAUTHORIZED);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', StatusCodes.UNAUTHORIZED);
    }

    return {
      token: this.generateToken(user),
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.createdAt
      }
    };
  }

  static generateToken(user) {
    if (!config.jwtSecret) {
      throw new Error('JWT_SECRET is required');
    }

    return jwt.sign(
      {
        sub: user.id,
        email: user.email
      },
      config.jwtSecret,
      {
        expiresIn: config.jwtExpiresIn
      }
    );
  }
}

module.exports = AuthService;
