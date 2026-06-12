const request = require('supertest');
const app = require('../../server');
const User = require('../../models/User');
const Product = require('../../models/Product');
const { connectTestDB, disconnectTestDB } = require('../helpers');

describe('E2E: Validation Tests', () => {
    let adminToken;

    beforeAll(async () => {
        await connectTestDB();
    });

    afterAll(async () => {
        await disconnectTestDB();
    });

    beforeEach(async () => {
        await User.deleteMany();
        await Product.deleteMany();

        const admin = await User.create({
            name: 'Admin',
            email: 'admin@test.com',
            password: 'password123',
            role: 'admin'
        });
        adminToken = admin.getSignedJwtToken();
    });

    describe('Auth Validation', () => {
        it('should reject register with missing name', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    email: 'test@test.com',
                    password: 'password123'
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject register with missing email', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Test',
                    password: 'password123'
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject register with missing password', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Test',
                    email: 'test@test.com'
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject login with missing fields', async () => {
            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({});

            expect(res.statusCode).toEqual(400);
        });

        it('should reject forgot password with invalid email', async () => {
            const res = await request(app)
                .post('/api/v1/auth/forgotpassword')
                .send({ email: 'notanemail' });

            expect(res.statusCode).toEqual(400);
        });
    });

    describe('Product Validation', () => {
        it('should reject product with missing name', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    description: 'Test',
                    price: 10,
                    category: 'Serums',
                    stock: 10
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject product with missing description', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Test',
                    price: 10,
                    category: 'Serums',
                    stock: 10
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject product with missing price', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Test',
                    description: 'Test',
                    category: 'Serums',
                    stock: 10
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject product with missing category', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Test',
                    description: 'Test',
                    price: 10,
                    stock: 10
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should accept valid product', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Valid Product',
                    description: 'A valid product',
                    price: 29.99,
                    category: 'Cleansers',
                    stock: 25
                });

            expect(res.statusCode).toEqual(201);
        });

        it('should accept all valid categories', async () => {
            const categories = ['Moisturizers', 'Serums', 'Cleansers', 'Sun Protection', 'Body Care'];

            for (const category of categories) {
                const res = await request(app)
                    .post('/api/v1/products')
                    .set('Authorization', `Bearer ${adminToken}`)
                    .send({
                        name: `Product ${category}`,
                        description: `Test ${category}`,
                        price: 10,
                        category,
                        stock: 10
                    });

                expect(res.statusCode).toEqual(201);
            }
        });
    });

    describe('Order Validation', () => {
        it('should reject order with invalid status', async () => {
            const user = await User.create({
                name: 'User',
                email: 'user@test.com',
                password: 'password123'
            });

            const product = await Product.create({
                name: 'Test Product',
                description: 'Test',
                price: 10,
                category: 'Serums',
                stock: 10,
                user: user._id
            });

            const order = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${user.getSignedJwtToken()}`)
                .send({
                    orderItems: [{
                        name: 'Test Product',
                        qty: 1,
                        image: 'no-photo.jpg',
                        price: 10,
                        product: product._id
                    }],
                    shippingAddress: {
                        address: '123 Test St',
                        city: 'Harare',
                        postalCode: '0000',
                        country: 'Zimbabwe'
                    },
                    paymentMethod: 'Paynow',
                    itemsPrice: 10,
                    taxPrice: 0,
                    shippingPrice: 5,
                    totalPrice: 15,
                    branch: 'Harare'
                });

            const res = await request(app)
                .put(`/api/v1/orders/${order.body.data._id}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'InvalidStatus' });

            expect(res.statusCode).toEqual(400);
        });

        it('should accept valid order statuses', async () => {
            const user = await User.create({
                name: 'User',
                email: 'user@test.com',
                password: 'password123'
            });

            const admin = await User.findOne({ email: 'admin@test.com' });

            const product = await Product.create({
                name: 'Test Product',
                description: 'Test',
                price: 10,
                category: 'Serums',
                stock: 100,
                user: admin._id
            });

            const order = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${user.getSignedJwtToken()}`)
                .send({
                    orderItems: [{
                        name: 'Test Product',
                        qty: 1,
                        image: 'no-photo.jpg',
                        price: 10,
                        product: product._id
                    }],
                    shippingAddress: {
                        address: '123 Test St',
                        city: 'Harare',
                        postalCode: '0000',
                        country: 'Zimbabwe'
                    },
                    paymentMethod: 'Paynow',
                    itemsPrice: 10,
                    taxPrice: 0,
                    shippingPrice: 5,
                    totalPrice: 15,
                    branch: 'Harare'
                });

            const statuses = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

            for (const status of statuses) {
                const res = await request(app)
                    .put(`/api/v1/orders/${order.body.data._id}/status`)
                    .set('Authorization', `Bearer ${admin.getSignedJwtToken()}`)
                    .send({ status });

                expect(res.statusCode).toEqual(200);
            }
        });
    });
});
