const { StatusCodes } = require('http-status-codes');
const mongoose = require('mongoose');

const AssetRepository = require('../repositories/asset.repository');
const AppError = require('../utils/app-error');

class AssetService {
  static list(userId) {
    return AssetRepository.findAllByUserId(userId);
  }

  static create(userId, payload) {
    return AssetRepository.create({ userId, ...payload });
  }

  static async update(userId, id, payload) {
    this.ensureObjectId(id);
    const asset = await AssetRepository.updateByIdAndUserId(id, userId, payload);

    if (!asset) {
      throw new AppError('Asset not found', StatusCodes.NOT_FOUND);
    }

    return asset;
  }

  static async delete(userId, id) {
    this.ensureObjectId(id);
    const asset = await AssetRepository.deleteByIdAndUserId(id, userId);

    if (!asset) {
      throw new AppError('Asset not found', StatusCodes.NOT_FOUND);
    }
  }

  static ensureObjectId(id) {
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid resource id', StatusCodes.BAD_REQUEST);
    }
  }
}

module.exports = AssetService;
