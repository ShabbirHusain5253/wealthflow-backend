const Liability = require('../models/liability.model');

class LiabilityRepository {
  static findAllByUserId(userId) {
    return Liability.find({ userId }).sort({ createdAt: -1 });
  }

  static create(payload) {
    return Liability.create(payload);
  }

  static updateByIdAndUserId(id, userId, payload) {
    return Liability.findOneAndUpdate({ _id: id, userId }, payload, { new: true, runValidators: true });
  }

  static deleteByIdAndUserId(id, userId) {
    return Liability.findOneAndDelete({ _id: id, userId });
  }

  static sumAmountsByUserId(userId) {
    return Liability.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
  }
}

module.exports = LiabilityRepository;
