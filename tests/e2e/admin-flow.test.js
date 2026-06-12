const request = require('supertest');
const app = require('../../server');
const User = require('../../models/User');
const Product = require('../../models/Product');
const Order = require('../../models/Order');
const { connectTestDB, disconnectTestDB } = require('../helpers');

describe('E2E: Admin Management Flow', () => {
    let adminToken;
    let userId;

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

        const admin = await User.create({
            name: 'Admin',
            email: 'admin@test.com',
            password: 'password123',
            role: 'admin'
        });
        adminToken = admin.getSignedJwtToken();
    });

    describe('Product CRUD', () => {
        it('should create, read, update, delete products', async () => {
            // Create
            const createRes = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'Test Product',
                    description: 'A test product',
                    price: 49.99,
                    category: 'Moisturizers',
                    stock: 100
                });

            expect(createRes.statusCode).toEqual(201);
            const productId = createRes.body.data._id;

            // Read all
            const listRes = await request(app)
                .get('/api/v1/products');

            expect(listRes.statusCode).toEqual(200);
            expect(listRes.body.data.length).toBe(1);

            // Read one
            const getRes = await request(app)
                .get(`/api/v1/products/${productId}`);

            expect(getRes.statusCode).toEqual(200);
            expect(getRes.body.data.name).toBe('Test Product');

            // Update
            const updateRes = await request(app)
                .put(`/api/v1/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ price: 59.99, name: 'Updated Product' });

            expect(updateRes.statusCode).toEqual(200);
            expect(updateRes.body.data.price).toBe(59.99);
            expect(updateRes.body.data.name).toBe('Updated Product');

            // Delete
            const deleteRes = await request(app)
                .delete(`/api/v1/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(deleteRes.statusCode).toEqual(200);

            // Verify deleted
            const verifyRes = await request(app)
                .get(`/api/v1/products/${productId}`);

            expect(verifyRes.statusCode).toEqual(404);
        });
    });

    describe('User Management', () => {
        it('should list, create, update, delete users', async () => {
            // Create user
            const createRes = await request(app)
                .post('/api/v1/users')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'New User',
                    email: 'new@test.com',
                    password: 'password123',
                    role: 'user'
                });

            expect(createRes.statusCode).toEqual(201);
            userId = createRes.body.data._id;

            // List users
            const listRes = await request(app)
                .get('/api/v1/users')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(listRes.statusCode).toEqual(200);
            expect(listRes.body.data.length).toBe(2); // admin + new user

            // Get single user
            const getRes = await request(app)
                .get(`/api/v1/users/${userId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(getRes.statusCode).toEqual(200);
            expect(getRes.body.data.email).toBe('new@test.com');

            // Update user
            const updateRes = await request(app)
                .put(`/api/v1/users/${userId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ name: 'Updated User', role: 'SALES' });

            expect(updateRes.statusCode).toEqual(200);
            expect(updateRes.body.data.name).toBe('Updated User');
            expect(updateRes.body.data.role).toBe('SALES');

            // Delete user
            const deleteRes = await request(app)
                .delete(`/api/v1/users/${userId}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(deleteRes.statusCode).toEqual(200);
        });
    });

    describe('Order Management', () => {
        it('should list all orders and update status', async () => {
            // Setup
            const user = await User.create({
                name: 'Customer',
                email: 'customer@test.com',
                password: 'password123'
            });

            const product = await Product.create({
                name: 'Order Product',
                description: 'Test',
                price: 25,
                category: 'Serums',
                stock: 50,
                user: userId
            });

            // Create order
            const orderRes = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${user.getSignedJwtToken()}`)
                .send({
                    orderItems: [{
                        name: 'Order Product',
                        qty: 1,
                        image: 'no-photo.jpg',
                        price: 25,
                        product: product._id
                    }],
                    shippingAddress: {
                        address: '123 Test St',
                        city: 'Harare',
                        postalCode: '0000',
                        country: 'Zimbabwe'
                    },
                    paymentMethod: 'Paynow',
                    itemsPrice: 25,
                    taxPrice: 0,
                    shippingPrice: 5,
                    totalPrice: 30,
                    branch: 'Harare'
                });

            const orderId = orderRes.body.data._id;

            // Admin lists all orders
            const listRes = await request(app)
                .get('/api/v1/orders')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(listRes.statusCode).toEqual(200);
            expect(listRes.body.data.length).toBe(1);

            // Admin updates status
            const statusRes = await request(app)
                .put(`/api/v1/orders/${orderId}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'Shipped' });

            expect(statusRes.statusCode).toEqual(200);
            expect(statusRes.body.data.status).toBe('Shipped');

            // Admin marks delivered
            const deliverRes = await request(app)
                .put(`/api/v1/orders/${orderId}/deliver`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(deliverRes.statusCode).toEqual(200);
            expect(deliverRes.body.data.isDelivered).toBe(true);
        });
    });

    describe('Analytics', () => {
        it('should return order and stock analytics', async () => {
            const orderAnalytics = await request(app)
                .get('/api/v1/analytics/orders')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(orderAnalytics.statusCode).toEqual(200);
            expect(orderAnalytics.body.data.overview).toBeDefined();
            expect(orderAnalytics.body.data.delivery).toBeDefined();

            const stockAnalytics = await request(app)
                .get('/api/v1/analytics/stock')
                .set('Authorization', `Bearer ${adminToken}`);

            expect(stockAnalytics.statusCode).toEqual(200);
            expect(Array.isArray(stockAnalytics.body.data)).toBe(true);
        });
    });
});
