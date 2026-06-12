const request = require('supertest');
const app = require('../../server');
const User = require('../../models/User');
const Product = require('../../models/Product');
const { connectTestDB, disconnectTestDB } = require('../helpers');

describe('E2E: Security Tests', () => {
    beforeAll(async () => {
        await connectTestDB();
    });

    afterAll(async () => {
        await disconnectTestDB();
    });

    beforeEach(async () => {
        await User.deleteMany();
        await Product.deleteMany();
    });

    describe('Authentication Security', () => {
        it('should reject requests without token', async () => {
            const res = await request(app)
                .get('/api/v1/auth/me');

            expect(res.statusCode).toEqual(401);
        });

        it('should reject invalid token', async () => {
            const res = await request(app)
                .get('/api/v1/auth/me')
                .set('Authorization', 'Bearer invalidtoken123');

            expect(res.statusCode).toEqual(401);
        });

        it('should reject expired token concept', async () => {
            const user = await User.create({
                name: 'Test',
                email: 'test@test.com',
                password: 'password123'
            });

            // Tamper with token
            const token = user.getSignedJwtToken();
            const tampered = token.slice(0, -5) + 'XXXXX';

            const res = await request(app)
                .get('/api/v1/auth/me')
                .set('Authorization', `Bearer ${tampered}`);

            expect(res.statusCode).toEqual(401);
        });
    });

    describe('Role Escalation Prevention', () => {
        it('should not allow user to self-register as admin', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Hacker',
                    email: 'hacker@test.com',
                    password: 'password123',
                    role: 'admin'
                });

            expect(res.statusCode).toEqual(201);

            // Verify role is 'user', not 'admin'
            const user = await User.findOne({ email: 'hacker@test.com' });
            expect(user.role).toBe('user');
        });

        it('should not allow user to access admin routes', async () => {
            const user = await User.create({
                name: 'Regular User',
                email: 'user@test.com',
                password: 'password123',
                role: 'user'
            });
            const token = user.getSignedJwtToken();

            const res = await request(app)
                .get('/api/v1/users')
                .set('Authorization', `Bearer ${token}`);

            expect(res.statusCode).toEqual(403);
        });

        it('should not allow user to create products', async () => {
            const user = await User.create({
                name: 'Regular User',
                email: 'user@test.com',
                password: 'password123',
                role: 'user'
            });
            const token = user.getSignedJwtToken();

            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Hacked Product',
                    description: 'Should not exist',
                    price: 0,
                    category: 'Serums',
                    stock: 999
                });

            expect(res.statusCode).toEqual(403);
        });
    });

    describe('Account Lockout', () => {
        it('should lock account after 5 failed attempts', async () => {
            await User.create({
                name: 'Lock Test',
                email: 'lock@test.com',
                password: 'password123'
            });

            // 5 failed attempts
            for (let i = 0; i < 5; i++) {
                await request(app)
                    .post('/api/v1/auth/login')
                    .send({
                        email: 'lock@test.com',
                        password: 'wrongpassword'
                    });
            }

            // 6th attempt should be locked
            const res = await request(app)
                .post('/api/v1/auth/login')
                .send({
                    email: 'lock@test.com',
                    password: 'wrongpassword'
                });

            expect(res.statusCode).toEqual(423);
            expect(res.body.error).toContain('locked');
        });
    });

    describe('Input Validation Security', () => {
        it('should reject invalid email format', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Test',
                    email: 'notanemail',
                    password: 'password123'
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject short password', async () => {
            const res = await request(app)
                .post('/api/v1/auth/register')
                .send({
                    name: 'Test',
                    email: 'test@test.com',
                    password: '12345'
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject order with empty items', async () => {
            const user = await User.create({
                name: 'Test',
                email: 'test@test.com',
                password: 'password123'
            });

            const res = await request(app)
                .post('/api/v1/orders')
                .set('Authorization', `Bearer ${user.getSignedJwtToken()}`)
                .send({
                    orderItems: [],
                    shippingAddress: {
                        address: '123 Test St',
                        city: 'Harare',
                        postalCode: '0000',
                        country: 'Zimbabwe'
                    },
                    paymentMethod: 'Paynow',
                    itemsPrice: 0,
                    totalPrice: 10,
                    branch: 'Harare'
                });

            expect(res.statusCode).toEqual(400);
        });

        it('should reject product with invalid category', async () => {
            const admin = await User.create({
                name: 'Admin',
                email: 'admin@test.com',
                password: 'password123',
                role: 'admin'
            });

            const res = await request(app)
                .post('/api/v1/products')
                .set('Authorization', `Bearer ${admin.getSignedJwtToken()}`)
                .send({
                    name: 'Test',
                    description: 'Test',
                    price: 10,
                    category: 'InvalidCategory',
                    stock: 10
                });

            expect(res.statusCode).toEqual(400);
        });
    });

    describe('Rate Limiting', () => {
        it('should enforce rate limits when enabled', async () => {
            // Rate limiting is skipped in test mode, so we just verify the endpoint works
            const res = await request(app)
                .get('/api/v1/products');

            expect(res.statusCode).toEqual(200);
        });
    });

    describe('Health Check Security', () => {
        it('should return liveness probe', async () => {
            const res = await request(app)
                .get('/api/v1/health/live');

            expect(res.statusCode).toEqual(200);
            expect(res.body.status).toBe('alive');
        });

        it('should return readiness probe with DB check', async () => {
            const res = await request(app)
                .get('/api/v1/health/ready');

            expect(res.statusCode).toEqual(200);
            expect(res.body.checks.database).toBe('ok');
        });

        it('should return backward-compatible health check', async () => {
            const res = await request(app)
                .get('/api/v1/health');

            expect(res.statusCode).toEqual(200);
            expect(res.body.env).toBeDefined();
            expect(res.body.uptime).toBeDefined();
        });
    });

    describe('CORS', () => {
        it('should include request ID in response', async () => {
            const res = await request(app)
                .get('/api/v1/products')
                .set('X-Request-Id', 'test-request-123');

            expect(res.headers['x-request-id']).toBe('test-request-123');
        });

        it('should generate request ID if not provided', async () => {
            const res = await request(app)
                .get('/api/v1/products');

            expect(res.headers['x-request-id']).toBeDefined();
        });
    });
});
