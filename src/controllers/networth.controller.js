const { StatusCodes } = require('http-status-codes');

const NetWorthService = require('../services/networth.service');

class NetWorthController {
  static async getTimeline(req, res) {
    const result = await NetWorthService.getTimeline(req.user.id, req.query.filter);
    return res.api(StatusCodes.OK, true, 'Net worth timeline retrieved successfully', result);
  }

  static async recalculate(req, res) {
    const snapshot = await NetWorthService.recalculate(req.user.id);
    return res.api(StatusCodes.CREATED, true, 'Net worth recalculated successfully', snapshot);
  }
}

module.exports = NetWorthController;
