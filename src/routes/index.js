const express = require('express');

const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const assetRoutes = require('./asset.routes');
const liabilityRoutes = require('./liability.routes');
const netWorthRoutes = require('./networth.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/assets', assetRoutes);
router.use('/liabilities', liabilityRoutes);
router.use('/networth', netWorthRoutes);

module.exports = router;
