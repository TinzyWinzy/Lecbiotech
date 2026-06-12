const Joi = require('joi');

const orderItem = Joi.object({
    name: Joi.string().required(),
    qty: Joi.number().integer().min(1).required(),
    image: Joi.string().required(),
    price: Joi.number().min(0).required(),
    product: Joi.string().required(),
});

const createOrder = Joi.object({
    orderItems: Joi.array().items(orderItem).min(1).required(),
    shippingAddress: Joi.object({
        address: Joi.string().required(),
        city: Joi.string().required(),
        postalCode: Joi.string().required(),
        country: Joi.string().required(),
    }).required(),
    paymentMethod: Joi.string().required(),
    itemsPrice: Joi.number().min(0).required(),
    taxPrice: Joi.number().min(0).default(0),
    shippingPrice: Joi.number().min(0).default(0),
    totalPrice: Joi.number().min(0).required(),
    branch: Joi.string().required(),
    orderType: Joi.string().valid('standard', 'quotation').default('standard'),
});

const updateOrderStatus = Joi.object({
    status: Joi.string().valid('Processing', 'Shipped', 'Delivered', 'Cancelled').required(),
});

module.exports = {
    createOrder,
    updateOrderStatus,
};
