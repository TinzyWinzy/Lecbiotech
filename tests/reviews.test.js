const request = require('supertest');
const app = require('../server');
const Product = require('../models/Product');
const User = require('../models/User');
const Review = require('../models/Review');
const { connectTestDB, disconnectTestDB } = require('./helpers');

describe('Review Endpoints', () => {
    let token;
    let userId;
    let product;

    beforeAll(async () => {
        await connectTestDB();
    });

    afterAll(async () => {
        await disconnectTestDB();
    });

    beforeEach(async () => {
        await User.deleteMany();
        await Product.deleteMany();
        await Review.deleteMany();

        const user = await User.create({
            name: 'Reviewer',
            email: 'reviewer@example.com',
            password: 'password123',
            role: 'user'
        });
        userId = user._id;
        token = user.getSignedJwtToken();

        product = await Product.create({
            name: 'Review Product',
            description: 'Test description',
            price: 50,
            category: 'Serums',
            user: userId
        });
    });

    describe('POST /api/v1/products/:productId/reviews', () => {
        it('should add a review', async () => {
            const res = await request(app)
                .post(`/api/v1/products/${product._id}/reviews`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Great product',
                    text: 'I loved this serum, it really works for hydration',
                    rating: 5
                });

            expect(res.statusCode).toEqual(201);
            expect(res.body.data.rating).toBe(5);
        });

        it('should update product averageRating', async () => {
            await request(app)
                .post(`/api/v1/products/${product._id}/reviews`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Great product',
                    text: 'Loved it!',
                    rating: 5
                });

            const updated = await Product.findById(product._id);
            expect(updated.averageRating).toBe(5);
        });

        it('should reject duplicate review from same user', async () => {
            await Review.create({
                title: 'Existing',
                text: 'Existing review',
                rating: 4,
                product: product._id,
                user: userId
            });

            const res = await request(app)
                .post(`/api/v1/products/${product._id}/reviews`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Duplicate',
                    text: 'Another text',
                    rating: 4
                });

            expect(res.statusCode).toEqual(400);
            expect(res.body.success).toBe(false);
        });

        it('should reject review with invalid rating', async () => {
            const res = await request(app)
                .post(`/api/v1/products/${product._id}/reviews`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    title: 'Bad rating',
                    text: 'Test',
                    rating: 10
                });

            expect(res.statusCode).toEqual(400);
        });
    });
});
