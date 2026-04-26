const { StatusCodes } = require('http-status-codes');

const UserService = require('../services/user.service');

class UserController {
  static async me(req, res) {
    return res.api(StatusCodes.OK, true, 'User profile retrieved successfully', UserService.getProfile(req.user));
  }
}

module.exports = UserController;
