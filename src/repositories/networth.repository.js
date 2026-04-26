const NetWorthSnapshot = require('../models/networth-snapshot.model');

class NetWorthRepository {
  static create(payload) {
    return NetWorthSnapshot.create(payload);
  }

  static findByUserIdAndDateRange(userId, fromDate) {
    const query = { userId };

    if (fromDate) {
      query.date = { $gte: fromDate };
    }

    return NetWorthSnapshot.find(query).sort({ date: 1, createdAt: 1 });
  }

  static findLatestByUserId(userId) {
    return NetWorthSnapshot.findOne({ userId }).sort({ date: -1, createdAt: -1 });
  }

  static findFirstByUserIdAndDateRange(userId, fromDate) {
    return NetWorthSnapshot.findOne({
      userId,
      ...(fromDate ? { date: { $gte: fromDate } } : {})
    }).sort({ date: 1, createdAt: 1 });
  }
}

module.exports = NetWorthRepository;
