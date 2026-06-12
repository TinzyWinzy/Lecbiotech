const request = require('supertest');
const app = require('../../server');
const User = require('../../models/User');
const Product = require('../../models/Product');
const Order = require('../../models/Order');
const Review = require('../../models/Review');
const { connectTestDB, disconnectTestDB } = require('../helpers');

describe('E2E: Complete User Journey', () => {
    let userToken;
    let userId;
    let productId;
    let orderId;

    beforeAll(async () => {
        await connectTestDB();
    });

    afterAll(async () => {
        await disconnectTestDB();
    });

    beforeEach(async () => {
        await User.deleteMany();
        await Product.deleteMany();
        await Order.deleteMany();
        await Review.deleteMany();
    });

    describe('Full Shopping Flow', () => {
        it('should complete: register → login → browse → add review → create order → view orders', async () => {
            // Step 1: Register
            const registerRes = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'E2E Test User',
                    email: 'e2e@test.com',
                    password: 'password123'
                });

            expect(registerRes.statusCode).toEqual(201);
            expect(registerRes.body.success).toBe(true);
            expect(registerRes.body.token).toBeDefined();
            userToken = registerRes.body.token;

            // Step 2: Get current user
            const meRes = await request(app)
                .get('/api/v1/auth/me')
                .set('Authorization', `Bearer ${userToken}`);

            expect(meRes.statusCode).toEqual(200);
            expect(meRes.body.data.email).toBe('e2e@test.com');
            userId = meRes.body.data._id;

            // Step 3: Admin creates a product
            const admin = await User.create({
                name: 'Admin',
                email: 'admin@test.com',
                password: 'password123',
                role: 'admin'
            });
            const adminToken = admin.getSignedJwtToken();

            const productRes = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'E2E Product',
                    description: 'Test product for E2E',
                    price: 99.99,
                    category: 'Serums',
                    stock: 50
                });

            expect(productRes.statusCode).toEqual(201);
            productId = productRes.body.data._id;

            // Step 4: Browse products
            const browseRes = await request(app)
                .get('/api/v1/products');

            expect(browseRes.statusCode).toEqual(200);
            expect(browseRes.body.data.length).toBe(1);
            expect(browseRes.body.data[0].name).toBe('E2E Product');

            // Step 5: Get single product
            const singleRes = await request(app)
                .get(`/api/v1/products/${productId}`);

            expect(singleRes.statusCode).toEqual(200);
            expect(singleRes.body.data.price).toBe(99.99);

            // Step 6: Add review
            const reviewRes = await request(app)
                .post(`/api/v1/products/${productId}/reviews`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    title: 'Great product',
                    text: 'Really enjoyed this serum',
                    rating: 5
                });

            expect(reviewRes.statusCode).toEqual(201);

            // Step 7: Get product reviews
            const reviewsRes = await request(app)
                .get(`/api/v1/products/${productId}/reviews`);

            expect(reviewsRes.statusCode).toEqual(200);
            expect(reviewsRes.body.data.length).toBe(1);

            // Step 8: Create order
            const orderRes = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    orderItems: [{
                        name: 'E2E Product',
                        qty: 2,
                        image: 'no-photo.jpg',
                        price: 99.99,
                        product: productId
                    }],
                    shippingAddress: {
                        address: '123 Test St',
                        city: 'Harare',
                        postalCode: '0000',
                        country: 'Zimbabwe'
                    },
                    paymentMethod: 'Paynow',
                    itemsPrice: 199.98,
                    taxPrice: 0,
                    shippingPrice: 10,
                    totalPrice: 209.98,
                    branch: 'Harare'
                });

            expect(orderRes.statusCode).toEqual(201);
            expect(orderRes.body.data.status).toBe('Processing');
            expect(orderRes.body.data.isPaid).toBe(false);
            orderId = orderRes.body.data._id;

            // Step 9: Verify stock decreased
            const stockRes = await request(app)
                .get(`/api/v1/products/${productId}`);

            expect(stockRes.body.data.stock).toBe(48);

            // Step 10: Get my orders
            const myOrdersRes = await request(app)
                .get('/api/v1/orders/myorders')
                .set('Authorization', `Bearer ${userToken}`);

            expect(myOrdersRes.statusCode).toEqual(200);
            expect(myOrdersRes.body.count).toBe(1);

            // Step 11: Get order by ID
            const orderByIdRes = await request(app)
                .get(`/api/v1/orders/${orderId}`)
                .set('Authorization', `Bearer ${userToken}`);

            expect(orderByIdRes.statusCode).toEqual(200);
            expect(orderByIdRes.body.data.totalPrice).toBe(209.98);
        });
    });

    describe('User Profile Management', () => {
        it('should update user details and password', async () => {
            const registerRes = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Profile User',
                    email: 'profile@test.com',
                    password: 'password123'
                });

            userToken = registerRes.body.token;

            // Update name
            const updateRes = await request(app)
                .put('/api/v1/auth/updatedetails')
                .set('Authorization', `Bearer ${userToken}`)
                .send({ name: 'Updated Name' });

            expect(updateRes.statusCode).toEqual(200);
            expect(updateRes.body.data.name).toBe('Updated Name');

            // Update password
            const passRes = await request(app)
                .put('/api/v1/auth/updatepassword')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    currentPassword: 'password123',
                    newPassword: 'newpassword456'
                });

            expect(passRes.statusCode).toEqual(200);
            expect(passRes.body.token).toBeDefined();

            // Login with new password
            const loginRes = await request(app)
                .post('/api/v1/auth/login')
                .send({
                    email: 'profile@test.com',
                    password: 'newpassword456'
                });

            expect(loginRes.statusCode).toEqual(200);
        });
    });

    describe('Order Cancellation with Stock Restore', () => {
        it('should restore stock when order is cancelled', async () => {
            // Setup admin and product
            const admin = await User.create({
                name: 'Admin',
                email: 'admin@test.com',
                password: 'password123',
                role: 'admin'
            });
            const adminToken = admin.getSignedJwtToken();

            const product = await Product.create({
                name: 'Stock Test Product',
                description: 'Test',
                price: 50,
                category: 'Serums',
                stock: 10,
                user: admin._id
            });

            // Setup user
            const user = await User.create({
                name: 'User',
                email: 'user@test.com',
                password: 'password123'
            });
            const userToken = user.getSignedJwtToken();

            // Create order (3 items)
            const orderRes = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    orderItems: [{
                        name: 'Stock Test Product',
                        qty: 3,
                        image: 'no-photo.jpg',
                        price: 50,
                        product: product._id
                    }],
                    shippingAddress: {
                        address: '123 Test St',
                        city: 'Harare',
                        postalCode: '0000',
                        country: 'Zimbabwe'
                    },
                    paymentMethod: 'Paynow',
                    itemsPrice: 150,
                    taxPrice: 0,
                    shippingPrice: 10,
                    totalPrice: 160,
                    branch: 'Harare'
                });

            orderId = orderRes.body.data._id;

            // Verify stock decreased
            const afterOrder = await Product.findById(product._id);
            expect(afterOrder.stock).toBe(7);

            // Cancel order
            const cancelRes = await request(app)
                .put(`/api/v1/orders/${orderId}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'Cancelled' });

            expect(cancelRes.statusCode).toEqual(200);

            // Verify stock restored
            const afterCancel = await Product.findById(product._id);
            expect(afterCancel.stock).toBe(10);
        });
    });
});
