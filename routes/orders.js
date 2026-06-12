const express = require('express');
const {
    addOrderItems,
    getOrderById,
    updateOrderToPaid,
    updateOrderToDelivered,
    updateOrderStatus,
    getMyOrders,
    getOrders,
    orderPOPUpload,
    initiatePaynowPayment,
    updatePaynowStatus
} = require('../controllers/orders');

const Order = require('../models/Order');

const router = express.Router();

const advancedResults = require('../middleware/advancedResults');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const orderValidation = require('../validation/orders');

router
    .route('/')
    .get(protect, authorize('admin', 'MNGMT', 'DISP'), advancedResults(Order, 'user'), getOrders)
    .post(protect, validate(orderValidation.createOrder), addOrderItems);

router.route('/myorders').get(protect, getMyOrders);

router.route('/:id').get(protect, getOrderById);

router.route('/:id/pay').put(protect, updateOrderToPaid);

router.route('/:id/deliver').put(protect, authorize('admin', 'DISP'), updateOrderToDelivered);

router.route('/:id/status').put(protect, authorize('admin', 'DISP', 'MNGMT'), validate(orderValidation.updateOrderStatus), updateOrderStatus);

router.route('/:id/pop').put(protect, orderPOPUpload);

router.post('/:id/paynow', protect, initiatePaynowPayment);
router.post('/paynow/update', updatePaynowStatus);

module.exports = router;

