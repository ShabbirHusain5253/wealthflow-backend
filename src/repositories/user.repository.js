const User = require('../models/user.model');

class UserRepository {
  static create(payload) {
    return User.create(payload);
  }

  static findByEmail(email) {
    return User.findOne({ email });
  }

  static findById(id) {
    return User.findById(id);
  }
}

module.exports = UserRepository;
