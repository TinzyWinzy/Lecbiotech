const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Get order analytics
// @route   GET /api/v1/analytics/orders
// @access  Private/Admin
exports.getOrderAnalytics = asyncHandler(async (req, res, next) => {
    const stats = await Order.aggregate([
        {
            $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                avgTotalPrice: { $avg: '$totalPrice' },
                totalRevenue: { $sum: '$totalPrice' }
            }
        }
    ]);

    const deliveryStats = await Order.aggregate([
        {
            $match: { isDelivered: true }
        },
        {
            $project: {
                deliveryTime: {
                    $divide: [
                        { $subtract: ['$deliveredAt', '$createdAt'] },
                        3600000 // Convert to hours
                    ]
                }
            }
        },
        {
            $group: {
                _id: null,
                avgDeliveryTime: { $avg: '$deliveryTime' }
            }
        }
    ]);

    res.status(200).json({
        success: true,
        data: {
            overview: stats[0] || { totalOrders: 0, avgTotalPrice: 0, totalRevenue: 0 },
            delivery: deliveryStats[0] || { avgDeliveryTime: 0 }
        }
    });
});

// @desc    Get stock analytics
// @route   GET /api/v1/analytics/stock
// @access  Private/Admin
exports.getStockAnalytics = asyncHandler(async (req, res, next) => {
    const products = await Product.find({}, 'name stock branchStocks');

    res.status(200).json({
        success: true,
        data: products
    });
});
