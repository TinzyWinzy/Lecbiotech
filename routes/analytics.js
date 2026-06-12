const express = require('express');
const { getOrderAnalytics, getStockAnalytics } = require('../controllers/analytics');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin', 'MNGMT'));

router.route('/orders').get(getOrderAnalytics);
router.route('/stock').get(getStockAnalytics);

module.exports = router;
