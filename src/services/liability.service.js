const { StatusCodes } = require('http-status-codes');
const mongoose = require('mongoose');

const LiabilityRepository = require('../repositories/liability.repository');
const AppError = require('../utils/app-error');

class LiabilityService {
  static list(userId) {
    return LiabilityRepository.findAllByUserId(userId);
  }

  static create(userId, payload) {
    return LiabilityRepository.create({ userId, ...payload });
  }

  static async update(userId, id, payload) {
    this.ensureObjectId(id);
    const liability = await LiabilityRepository.updateByIdAndUserId(id, userId, payload);

    if (!liability) {
      throw new AppError('Liability not found', StatusCodes.NOT_FOUND);
    }

    return liability;
  }

  static async delete(userId, id) {
    this.ensureObjectId(id);
    const liability = await LiabilityRepository.deleteByIdAndUserId(id, userId);

    if (!liability) {
      throw new AppError('Liability not found', StatusCodes.NOT_FOUND);
    }
  }

  static ensureObjectId(id) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid resource id', StatusCodes.BAD_REQUEST);
    }
  }
}

module.exports = LiabilityService;
