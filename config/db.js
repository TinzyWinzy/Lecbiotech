const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            maxPoolSize: 10,
            minPoolSize: 2,
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 45000,
        });
        logger.info(`MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
        logger.error(`MongoDB connection error: ${err.message}`);
        throw err;
    }
};

// Log slow queries in development
if (process.env.NODE_ENV === 'development') {
    mongoose.set('debug', (collectionName, method, query, doc) => {
        const start = Date.now();
        const result = doc;
        const duration = Date.now() - start;
        if (duration > 100) {
            logger.warn('Slow Mongoose query', {
                collection: collectionName,
                method,
                query: JSON.stringify(query),
                duration: `${duration}ms`,
            });
        }
    });
}

// Log MongoDB connection events
mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
    logger.info('MongoDB reconnected');
});

mongoose.connection.on('error', (err) => {
    logger.error('MongoDB error', { error: err.message });
});

module.exports = connectDB;
