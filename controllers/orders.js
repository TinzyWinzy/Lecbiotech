const path = require('path');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const Order = require('../models/Order');
const Product = require('../models/Product');
const paynow = require('../utils/paynow');

// @desc    Create new order
// @route   POST /api/v1/orders
// @access  Private
exports.addOrderItems = asyncHandler(async (req, res, next) => {
    const {
        orderItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        branch,
        orderType
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
        return next(new ErrorResponse('No order items', 400));
    }

    if (!branch) {
        return next(new ErrorResponse('Please specify a branch', 400));
    }

    // Atomic stock check + decrement: only succeeds if stock is sufficient
    // This prevents race conditions where two concurrent orders oversell
    const decrementedItems = [];
    for (const item of orderItems) {
        const result = await Product.findOneAndUpdate(
            {
                _id: item.product,
                $or: orderType === 'quotation'
                    ? [{ stock: { $gte: 0 } }]
                    : [{ stock: { $gte: item.qty } }]
            },
            { $inc: { stock: -item.qty } },
            { new: true }
        );

        if (!result) {
            // Roll back any already-decremented stock
            for (const done of decrementedItems) {
                await Product.findByIdAndUpdate(done.productId, { $inc: { stock: done.qty } });
            }
            const existing = await Product.findById(item.product);
            const name = existing ? existing.name : item.product;
            return next(new ErrorResponse(
                `Insufficient stock for product: ${name}`,
                400
            ));
        }
        decrementedItems.push({ productId: item.product, qty: item.qty });
    }

    try {
        const order = await Order.create({
            orderItems,
            user: req.user.id,
            shippingAddress,
            paymentMethod,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
            branch,
            orderType: orderType || 'standard',
            status: 'Processing'
        });

        res.status(201).json({
            success: true,
            data: order
        });
    } catch (err) {
        // Roll back stock decrements if order creation fails
        for (const done of decrementedItems) {
            await Product.findByIdAndUpdate(done.productId, { $inc: { stock: done.qty } });
        }
        throw err;
    }
});

// @desc    Get order by ID
// @route   GET /api/v1/orders/:id
// @access  Private
exports.getOrderById = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id).populate(
        'user',
        'name email'
    );

    if (!order) {
        return next(new ErrorResponse('Order not found', 404));
    }

    // Check if owner, admin, or MNGMT/DISP roles
    const allowedRoles = ['admin', 'MNGMT', 'DISP'];
    const isOwner = order.user._id.toString() === req.user.id;
    const isStaff = allowedRoles.includes(req.user.role);
    if (!isOwner && !isStaff) {
        return next(new ErrorResponse('Not authorized to access this order', 401));
    }

    res.status(200).json({
        success: true,
        data: order
    });
});

// @desc    Update order to paid
// @route   PUT /api/v1/orders/:id/pay
// @access  Private
exports.updateOrderToPaid = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(new ErrorResponse('Order not found', 404));
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
        id: req.body.id,
        status: req.body.status,
        update_time: req.body.update_time,
        email_address: req.body.email_address
    };

    const updatedOrder = await order.save();

    res.status(200).json({
        success: true,
        data: updatedOrder
    });
});

// @desc    Update order to delivered
// @route   PUT /api/v1/orders/:id/deliver
// @access  Private/Admin
exports.updateOrderToDelivered = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(new ErrorResponse('Order not found', 404));
    }

    order.isDelivered = true;
    order.deliveredAt = Date.now();
    order.status = 'Delivered';

    const updatedOrder = await order.save();

    res.status(200).json({
        success: true,
        data: updatedOrder
    });
});

// @desc    Update order status (Processing/Shipped/Delivered/Cancelled)
// @route   PUT /api/v1/orders/:id/status
// @access  Private/Admin/DISP
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
    const { status } = req.body;
    const allowed = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
        return next(new ErrorResponse(`Invalid status. Allowed: ${allowed.join(', ')}`, 400));
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
        return next(new ErrorResponse('Order not found', 404));
    }

    // If cancelling, restore stock
    if (status === 'Cancelled' && order.status !== 'Cancelled') {
        for (const item of order.orderItems) {
            await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty } });
        }
    }

    order.status = status;
    if (status === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = Date.now();
    }

    const updated = await order.save();
    res.status(200).json({ success: true, data: updated });
});

// @desc    Get logged in user orders
// @route   GET /api/v1/orders/myorders
// @access  Private
exports.getMyOrders = asyncHandler(async (req, res, next) => {
    const orders = await Order.find({ user: req.user.id }).sort('-createdAt');

    res.status(200).json({
        success: true,
        count: orders.length,
        data: orders
    });
});

// @desc    Get all orders
// @route   GET /api/v1/orders
// @access  Private/Admin
exports.getOrders = asyncHandler(async (req, res, next) => {
    res.status(200).json(res.advancedResults);
});

// @desc    Upload Proof of Payment (POP) for order
// @route   PUT /api/v1/orders/:id/pop
// @access  Private
exports.orderPOPUpload = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(
            new ErrorResponse(`Order not found with id of ${req.params.id}`, 404)
        );
    }

    if (order.user.toString() !== req.user.id && req.user.role !== 'admin') {
        return next(
            new ErrorResponse(
                `User ${req.user.id} is not authorized to upload POP for this order`,
                401
            )
        );
    }

    if (!req.files) {
        return next(new ErrorResponse(`Please upload a file`, 400));
    }

    const file = req.files.file;

    if (!file.mimetype.startsWith('image') && file.mimetype !== 'application/pdf') {
        return next(new ErrorResponse(`Please upload an image or PDF file`, 400));
    }

    if (file.size > process.env.MAX_FILE_UPLOAD) {
        return next(
            new ErrorResponse(
                `Please upload a file less than ${process.env.MAX_FILE_UPLOAD}`,
                400
            )
        );
    }

    file.name = `pop_${order._id}${path.parse(file.name).ext}`;

    file.mv(`${process.env.FILE_UPLOAD_PATH}/${file.name}`, async err => {
        if (err) {
            console.error(err);
            return next(new ErrorResponse(`Problem with file upload`, 500));
        }

        await Order.findByIdAndUpdate(req.params.id, { proofOfPayment: file.name });

        res.status(200).json({
            success: true,
            data: file.name
        });
    });
});

// @desc    Initiate Paynow payment
// @route   POST /api/v1/orders/:id/paynow
// @access  Private
exports.initiatePaynowPayment = asyncHandler(async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
        return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404));
    }

    const { email, method, phone } = req.body;

    if (!email) {
        return next(new ErrorResponse('Please provide an email for Paynow transaction', 400));
    }

    const payment = paynow.createPayment(`Order #${order._id}`, email);

    order.orderItems.forEach(item => {
        payment.add(item.name, item.price);
    });

    if (method && (method === 'ecocash' || method === 'onemoney')) {
        if (!phone) {
            return next(new ErrorResponse('Please provide a phone number for mobile money payment', 400));
        }

        const response = await paynow.sendMobile(payment, phone, method);

        if (response.success) {
            res.status(200).json({
                success: true,
                pollUrl: response.pollUrl,
                instructions: response.instructions || 'Please check your phone for the payment prompt'
            });
        } else {
            return next(new ErrorResponse(`Paynow mobile error: ${response.error}`, 400));
        }
    } else {
        const response = await paynow.send(payment);

        if (response.success) {
            res.status(200).json({
                success: true,
                redirectUrl: response.redirectUrl,
                pollUrl: response.pollUrl
            });
        } else {
            return next(new ErrorResponse(`Paynow error: ${response.error}`, 400));
        }
    }
});

// @desc    Update Paynow payment status (Webhook)
// @route   POST /api/v1/orders/paynow/update
// @access  Public (verified via Paynow hash)
exports.updatePaynowStatus = asyncHandler(async (req, res, next) => {
    const status = paynow.parseStatusUpdate(req.body);

    if (status.status === 'Paid' || status.status === 'Awaiting Delivery') {
        const reference = status.reference || '';
        const orderId = reference.split('#')[1];

        if (orderId) {
            const order = await Order.findById(orderId);
            if (order) {
                order.isPaid = true;
                order.paidAt = Date.now();
                order.paymentResult = {
                    id: status.paynowreference,
                    status: status.status,
                    update_time: new Date().toISOString(),
                    email_address: status.pollurl
                };
                await order.save();
            }
        }
    }

    res.status(200).send('OK');
});

