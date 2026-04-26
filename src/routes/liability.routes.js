const express = require('express');

const LiabilityController = require('../controllers/liability.controller');
const authMiddleware = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/async-handler');
const {
  createFinancialEntrySchema,
  updateFinancialEntrySchema
} = require('../validations/financial.validation');

const router = express.Router();

router.use(authMiddleware);
router.get('/', asyncHandler(LiabilityController.list));
router.post('/', validate(createFinancialEntrySchema), asyncHandler(LiabilityController.create));
router.put('/:id', validate(updateFinancialEntrySchema), asyncHandler(LiabilityController.update));
router.delete('/:id', asyncHandler(LiabilityController.delete));

module.exports = router;
