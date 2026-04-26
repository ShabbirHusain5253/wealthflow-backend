const express = require('express');

const NetWorthController = require('../controllers/networth.controller');
const authMiddleware = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/async-handler');
const { netWorthFilterSchema } = require('../validations/networth.validation');

const router = express.Router();

router.use(authMiddleware);
router.get('/', validate(netWorthFilterSchema, 'query'), asyncHandler(NetWorthController.getTimeline));
router.post('/recalculate', asyncHandler(NetWorthController.recalculate));

module.exports = router;
