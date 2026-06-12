const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const Product = require('../models/Product');
const User = require('../models/User');
const { connectTestDB, disconnectTestDB } = require('./helpers');

describe('Product Endpoints', () => {
    let adminToken;
    let userToken;
    let adminId;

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
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'password123',
            role: 'admin'
        });
        adminId = admin._id;
        adminToken = admin.getSignedJwtToken();

        const user = await User.create({
            name: 'Normal User',
            email: 'user@example.com',
            password: 'password123',
            role: 'user'
        });
        userToken = user.getSignedJwtToken();
    });

    describe('GET /api/v1/products', () => {
        it('should list all products', async () => {
            await Product.create({
                name: 'Test Serum',
                description: 'Test description for testing',
                price: 50,
                category: 'Serums',
                user: adminId
            });

            const res = await request(app).get('/api/v1/products');

            expect(res.statusCode).toEqual(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);
        });

        it('should support fuzzy search', async () => {
            await Product.create({
                name: 'Hyaluronic Serum',
                description: 'Hydration',
                price: 45,
                category: 'Serums',
                user: adminId
            });

            const res = await request(app).get('/api/v1/products?q=Hyaluronic');

            expect(res.statusCode).toEqual(200);
            expect(res.body.data.length).toBe(1);
        });
    });

    describe('GET /api/v1/products/:id', () => {
        it('should return single product', async () => {
            const product = await Product.create({
                name: 'Single Test',
                description: 'Test description',
                price: 10,
                category: 'Cleansers',
                user: adminId
            });

            const res = await request(app).get(`/api/v1/products/${product._id}`);

            expect(res.statusCode).toEqual(200);
            expect(res.body.data.name).toBe('Single Test');
        });

        it('should return 404 for unknown id', async () => {
            const fakeId = new mongoose.Types.ObjectId();
            const res = await request(app).get(`/api/v1/products/${fakeId}`);
            expect(res.statusCode).toEqual(404);
        });
    });

    describe('POST /api/v1/products', () => {
        it('should create a product as admin', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'New Product',
                    description: 'New product description for testing',
                    price: 100,
                    category: 'Moisturizers',
                    stock: 20
                });

            expect(res.statusCode).toEqual(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.name).toBe('New Product');
        });

        it('should reject creation by non-admin', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    name: 'Unauthorized Product',
                    description: 'Should not work',
                    price: 100,
                    category: 'Cleansers'
                });

            expect(res.statusCode).toEqual(403);
            expect(res.body.success).toBe(false);
        });

        it('should reject creation without auth', async () => {
            const res = await request(app)
                .post('/api/v1/products')
                .send({
                    name: 'No Auth',
                    description: 'No auth test',
                    price: 100,
                    category: 'Cleansers'
                });

            expect(res.statusCode).toEqual(401);
        });
    });

    describe('PUT /api/v1/products/:id', () => {
        it('should update a product as admin', async () => {
            const product = await Product.create({
                name: 'Original',
                description: 'Original description',
                price: 10,
                category: 'Serums',
                user: adminId
            });

            const res = await request(app)
                .put(`/api/v1/products/${product._id}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ price: 99 });

            expect(res.statusCode).toEqual(200);
            expect(res.body.data.price).toBe(99);
        });
    });

    describe('DELETE /api/v1/products/:id', () => {
        it('should delete a product as admin', async () => {
            const product = await Product.create({
                name: 'To Delete',
                description: 'Product to be deleted',
                price: 10,
                category: 'Serums',
                user: adminId
            });

            const res = await request(app)
                .delete(`/api/v1/products/${product._id}`)
                .set('Authorization', `Bearer ${adminToken}`);

            expect(res.statusCode).toEqual(200);

            const found = await Product.findById(product._id);
            expect(found).toBeNull();
        });
    });
});
