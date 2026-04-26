const { StatusCodes } = require('http-status-codes');

const AssetService = require('../services/asset.service');

class AssetController {
  static async list(req, res) {
    const assets = await AssetService.list(req.user.id);
    return res.api(StatusCodes.OK, true, 'Assets retrieved successfully', assets);
  }

  static async create(req, res) {
    const asset = await AssetService.create(req.user.id, req.body);
    return res.api(StatusCodes.CREATED, true, 'Asset created successfully', asset);
  }

  static async update(req, res) {
    const asset = await AssetService.update(req.user.id, req.params.id, req.body);
    return res.api(StatusCodes.OK, true, 'Asset updated successfully', asset);
  }

  static async delete(req, res) {
    await AssetService.delete(req.user.id, req.params.id);
    return res.api(StatusCodes.OK, true, 'Asset deleted successfully', null);
  }
}

module.exports = AssetController;
