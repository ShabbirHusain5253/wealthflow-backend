const express = require('express');

const AssetController = require('../controllers/asset.controller');
const authMiddleware = require('../middleware/auth.middleware');
const validate = require('../middleware/validate.middleware');
const asyncHandler = require('../utils/async-handler');
const {
  createFinancialEntrySchema,
  updateFinancialEntrySchema
} = require('../validations/financial.validation');

const router = express.Router();

router.use(authMiddleware);
router.get('/', asyncHandler(AssetController.list));
router.post('/', validate(createFinancialEntrySchema), asyncHandler(AssetController.create));
router.put('/:id', validate(updateFinancialEntrySchema), asyncHandler(AssetController.update));
router.delete('/:id', asyncHandler(AssetController.delete));

module.exports = router;
