const express = require('express');

const UserController = require('../controllers/user.controller');
const authMiddleware = require('../middleware/auth.middleware');
const asyncHandler = require('../utils/async-handler');

const router = express.Router();

router.get('/me', authMiddleware, asyncHandler(UserController.me));

module.exports = router;
