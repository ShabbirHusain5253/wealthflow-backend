const { StatusCodes } = require('http-status-codes');

const LiabilityService = require('../services/liability.service');

class LiabilityController {
  static async list(req, res) {
    const liabilities = await LiabilityService.list(req.user.id);
    return res.api(StatusCodes.OK, true, 'Liabilities retrieved successfully', liabilities);
  }

  static async create(req, res) {
    const liability = await LiabilityService.create(req.user.id, req.body);
    return res.api(StatusCodes.CREATED, true, 'Liability created successfully', liability);
  }

  static async update(req, res) {
    const liability = await LiabilityService.update(req.user.id, req.params.id, req.body);
    return res.api(StatusCodes.OK, true, 'Liability updated successfully', liability);
  }

  static async delete(req, res) {
    await LiabilityService.delete(req.user.id, req.params.id);
    return res.api(StatusCodes.OK, true, 'Liability deleted successfully', null);
  }
}

module.exports = LiabilityController;
