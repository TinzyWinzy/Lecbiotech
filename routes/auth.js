const express = require('express');
const {
    register,
    login,
    logout,
    getMe,
    forgotPassword,
    resetPassword,
    updateDetails,
    updatePassword
} = require('../controllers/auth');

const router = express.Router();

const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const authValidation = require('../validation/auth');

router.post('/register', validate(authValidation.register), register);
router.post('/login', validate(authValidation.login), login);
router.get('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/updatedetails', protect, validate(authValidation.updateDetails), updateDetails);
router.put('/updatepassword', protect, validate(authValidation.updatePassword), updatePassword);
router.post('/forgotpassword', validate(authValidation.forgotPassword), forgotPassword);
router.put('/resetpassword/:resettoken', validate(authValidation.resetPassword), resetPassword);

module.exports = router;
