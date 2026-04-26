const Asset = require('../models/asset.model');

class AssetRepository {
  static findAllByUserId(userId) {
    return Asset.find({ userId }).sort({ createdAt: -1 });
  }

  static create(payload) {
    return Asset.create(payload);
  }

  static updateByIdAndUserId(id, userId, payload) {
    return Asset.findOneAndUpdate({ _id: id, userId }, payload, { new: true, runValidators: true });
  }

  static deleteByIdAndUserId(id, userId) {
    return Asset.findOneAndDelete({ _id: id, userId });
  }

  static sumAmountsByUserId(userId) {
    return Asset.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
  }
}

module.exports = AssetRepository;
