class UserService {
  static getProfile(user) {
    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt
    };
  }
}

module.exports = UserService;
