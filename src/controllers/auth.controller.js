const { StatusCodes } = require('http-status-codes');

const AuthService = require('../services/auth.service');

class AuthController {
  static async register(req, res) {
    const result = await AuthService.register(req.body);
    return res.api(StatusCodes.CREATED, true, 'User registered successfully', result);
  }

  static async login(req, res) {
    const result = await AuthService.login(req.body);
    return res.api(StatusCodes.OK, true, 'Login successful', result);
  }
}

module.exports = AuthController;
