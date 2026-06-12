const request = require('supertest');
const app = require('../server');
const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');
const { connectTestDB, disconnectTestDB } = require('./helpers');

describe('Order Endpoints', () => {
    let userToken;
    let adminToken;
    let userId;
    let product;
    let lowStockProduct;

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

        const user = await User.create({
            name: 'Customer',
            email: 'customer@example.com',
            password: 'password123',
            role: 'user'
        });
        userId = user._id;
        userToken = user.getSignedJwtToken();

        const admin = await User.create({
            name: 'Admin',
            email: 'admin@example.com',
            password: 'password123',
            role: 'admin'
        });
        adminToken = admin.getSignedJwtToken();

        product = await Product.create({
            name: 'In Stock Serum',
            description: 'Plenty in stock',
            price: 50,
            category: 'Serums',
            stock: 100,
            user: admin._id
        });

        lowStockProduct = await Product.create({
            name: 'Low Stock Serum',
            description: 'Almost out',
            price: 30,
            category: 'Serums',
            stock: 5,
            user: admin._id
        });
    });

    const validShippingAddress = {
        address: '123 Main St',
        city: 'Harare',
        postalCode: '0000',
        country: 'Zimbabwe'
    };

    describe('POST /api/v1/orders', () => {
        it('should create a new order with valid stock', async () => {
            const res = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    orderItems: [
                        { product: product._id.toString(), name: product.name, qty: 2, price: product.price, image: 'no-photo.jpg' }
                    ],
                    shippingAddress: validShippingAddress,
                    paymentMethod: 'Paynow',
                    itemsPrice: 100,
                    taxPrice: 0,
                    shippingPrice: 10,
                    totalPrice: 110,
                    branch: 'Harare'
                });

            expect(res.statusCode).toEqual(201);
            expect(res.body.data.status).toBe('Processing');

            const updated = await Product.findById(product._id);
            expect(updated.stock).toBe(98);
        });

        it('should reject order with insufficient stock', async () => {
            const res = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    orderItems: [
                        { product: lowStockProduct._id.toString(), name: lowStockProduct.name, qty: 100, price: lowStockProduct.price, image: 'no-photo.jpg' }
                    ],
                    shippingAddress: validShippingAddress,
                    paymentMethod: 'Paynow',
                    itemsPrice: 3000,
                    taxPrice: 0,
                    shippingPrice: 10,
                    totalPrice: 3010,
                    branch: 'Harare'
                });

            expect(res.statusCode).toEqual(400);
            expect(res.body.success).toBe(false);

            // Stock should not have changed
            const unchanged = await Product.findById(lowStockProduct._id);
            expect(unchanged.stock).toBe(5);
        });

        it('should reject order with empty items', async () => {
            const res = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    orderItems: [],
                    shippingAddress: validShippingAddress,
                    paymentMethod: 'Paynow',
                    itemsPrice: 0,
                    totalPrice: 10,
                    branch: 'Harare'
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject order without branch', async () => {
            const res = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    orderItems: [
                        { product: product._id.toString(), name: product.name, qty: 1, price: product.price, image: 'no-photo.jpg' }
                    ],
                    shippingAddress: validShippingAddress,
                    paymentMethod: 'Paynow',
                    itemsPrice: 50,
                    totalPrice: 60
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject order without auth', async () => {
            const res = await request(app)
                .post('/api/v1/orders')
                .send({
                    orderItems: [{ product: product._id.toString(), qty: 1 }],
                    shippingAddress: validShippingAddress,
                    branch: 'Harare'
                });

            expect(res.statusCode).toEqual(401);
        });
    });

    describe('GET /api/v1/orders/myorders', () => {
        beforeEach(async () => {
            await Order.create({
                user: userId,
                orderItems: [{ name: 'Test', qty: 1, image: 'x', price: 50, product: product._id }],
                shippingAddress: validShippingAddress,
                paymentMethod: 'Paynow',
                itemsPrice: 50,
                taxPrice: 0,
                shippingPrice: 10,
                totalPrice: 60,
                branch: 'Harare'
            });
        });

        it('should return orders for the logged-in user', async () => {
            const res = await request(app)
                .get('/api/v1/orders/myorders')
                .set('Authorization', `Bearer ${userToken}`);

            expect(res.statusCode).toEqual(200);
            expect(res.body.count).toBe(1);
        });
    });

    describe('PUT /api/v1/orders/:id/status', () => {
        let order;

        beforeEach(async () => {
            order = await Order.create({
                user: userId,
                orderItems: [{ name: 'Test', qty: 1, image: 'x', price: 50, product: product._id }],
                shippingAddress: validShippingAddress,
                paymentMethod: 'Paynow',
                itemsPrice: 50,
                taxPrice: 0,
                shippingPrice: 10,
                totalPrice: 60,
                branch: 'Harare'
            });
        });

        it('should update order status as admin', async () => {
            const res = await request(app)
                .put(`/api/v1/orders/${order._id}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'Shipped' });

            expect(res.statusCode).toEqual(200);
            expect(res.body.data.status).toBe('Shipped');
        });

        it('should reject invalid status', async () => {
            const res = await request(app)
                .put(`/api/v1/orders/${order._id}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'Garbage' });

            expect(res.statusCode).toEqual(400);
        });

        it('should restore stock when cancelling', async () => {
            const stockBefore = await Product.findById(product._id);
            const before = stockBefore.stock;

            await request(app)
                .put(`/api/v1/orders/${order._id}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'Cancelled' });

            const stockAfter = await Product.findById(product._id);
            expect(stockAfter.stock).toBe(before + 1);
        });
    });
});
