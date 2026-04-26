const express = require('express');

const AuthController = require('../controllers/auth.controller');
const validate = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/async-handler');
const { authSchema } = require('../validations/auth.validation');

const router = express.Router();

router.post('/register', validate(authSchema), asyncHandler(AuthController.register));
router.post('/login', validate(authSchema), asyncHandler(AuthController.login));

module.exports = router;
