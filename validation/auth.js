const Joi = require('joi');

const register = Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(128).required(),
});

const login = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

const updateDetails = Joi.object({
    name: Joi.string().trim().min(2).max(50),
    email: Joi.string().email(),
}).min(1);

const updatePassword = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).max(128).required(),
});

const forgotPassword = Joi.object({
    email: Joi.string().email().required(),
});

const resetPassword = Joi.object({
    password: Joi.string().min(6).max(128).required(),
});

module.exports = {
    register,
    login,
    updateDetails,
    updatePassword,
    forgotPassword,
    resetPassword,
};
