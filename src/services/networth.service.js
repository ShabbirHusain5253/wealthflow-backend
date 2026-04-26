const mongoose = require('mongoose');
const { StatusCodes } = require('http-status-codes');

const { FILTER_TO_DAYS } = require('../constants/networth.constants');
const AssetRepository = require('../repositories/asset.repository');
const LiabilityRepository = require('../repositories/liability.repository');
const NetWorthRepository = require('../repositories/networth.repository');
const AppError = require('../utils/app-error');
const { startOfDay, startOfYear } = require('../utils/date.util');

class NetWorthService {
  static async recalculate(userId) {
    const [assetTotals, liabilityTotals] = await Promise.all([
      AssetRepository.sumAmountsByUserId(new mongoose.Types.ObjectId(userId)),
      LiabilityRepository.sumAmountsByUserId(new mongoose.Types.ObjectId(userId))
    ]);

    const totalAssets = assetTotals[0]?.total || 0;
    const totalLiabilities = liabilityTotals[0]?.total || 0;
    const netWorth = totalAssets - totalLiabilities;

    return NetWorthRepository.create({
      userId,
      netWorth,
      date: startOfDay()
    });
  }

  static async getTimeline(userId, filter) {
    const fromDate = this.resolveFromDate(filter);
    const [timeline, latest, first] = await Promise.all([
      NetWorthRepository.findByUserIdAndDateRange(userId, fromDate),
      NetWorthRepository.findLatestByUserId(userId),
      NetWorthRepository.findFirstByUserIdAndDateRange(userId, fromDate)
    ]);

    if (!latest) {
      return {
        timeline: [],
        lastUpdated: null,
        percentageChange: 0,
        absoluteChange: 0
      };
    }

    const baseline = first || latest;
    const absoluteChange = latest.netWorth - baseline.netWorth;
    const percentageChange =
      baseline.netWorth === 0 ? 0 : Number(((absoluteChange / baseline.netWorth) * 100).toFixed(2));

    return {
      timeline: timeline.map((entry) => ({
        id: entry.id,
        netWorth: entry.netWorth,
        date: entry.date
      })),
      lastUpdated: latest.createdAt,
      percentageChange,
      absoluteChange
    };
  }

  static resolveFromDate(filter) {
    if (!filter || filter === 'MAX') {
      return null;
    }

    if (filter === 'YTD') {
      return startOfYear();
    }

    const days = FILTER_TO_DAYS[filter];

    if (!days) {
      throw new AppError('Invalid net worth filter', StatusCodes.BAD_REQUEST);
    }

    const date = new Date();
    date.setDate(date.getDate() - days);
    return startOfDay(date);
  }
}

module.exports = NetWorthService;
