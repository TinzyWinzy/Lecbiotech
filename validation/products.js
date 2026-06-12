const Joi = require('joi');

const createProduct = Joi.object({
    name: Joi.string().trim().min(1).max(100).required(),
    description: Joi.string().min(1).max(2000).required(),
    price: Joi.number().min(0).required(),
    category: Joi.string().valid('Moisturizers', 'Serums', 'Cleansers', 'Sun Protection', 'Body Care').required(),
    stock: Joi.number().integer().min(0).default(0),
    branchStocks: Joi.array().items(
        Joi.object({
            branch: Joi.string().required(),
            stock: Joi.number().integer().min(0).default(0),
        })
    ).default([]),
});

const updateProduct = Joi.object({
    name: Joi.string().trim().min(1).max(100),
    description: Joi.string().min(1).max(2000),
    price: Joi.number().min(0),
    category: Joi.string().valid('Moisturizers', 'Serums', 'Cleansers', 'Sun Protection', 'Body Care'),
    stock: Joi.number().integer().min(0),
    branchStocks: Joi.array().items(
        Joi.object({
            branch: Joi.string().required(),
            stock: Joi.number().integer().min(0),
        })
    ),
}).min(1);

module.exports = {
    createProduct,
    updateProduct,
};
