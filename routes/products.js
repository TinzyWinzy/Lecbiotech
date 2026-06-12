const express = require('express');
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    productPhotoUpload
} = require('../controllers/products');

// Include other resource routers
const reviewRouter = require('./reviews');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const productValidation = require('../validation/products');

// Re-route into other resource routers
router.use('/:productId/reviews', reviewRouter);

const Product = require('../models/Product');
const advancedResults = require('../middleware/advancedResults');

router
    .route('/')
    .get(advancedResults(Product), getProducts)
    .post(protect, authorize('admin'), validate(productValidation.createProduct), createProduct);

router
    .route('/:id')
    .get(getProduct)
    .put(protect, authorize('admin'), validate(productValidation.updateProduct), updateProduct)
    .delete(protect, authorize('admin'), deleteProduct);

router.route('/:id/photo').put(protect, authorize('admin'), productPhotoUpload);

module.exports = router;
