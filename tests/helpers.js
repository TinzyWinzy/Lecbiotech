const mongoose = require('mongoose');

const TEST_DB_URI = process.env.MONGO_URI_TEST || process.env.MONGO_URI || 'mongodb://localhost:27017/lecbiotec_test';

const connectTestDB = async () => {
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(TEST_DB_URI);
    }
};

const disconnectTestDB = async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
    }
};

const clearDB = async (...models) => {
    for (const model of models) {
        if (model && typeof model.deleteMany === 'function') {
            await model.deleteMany();
        }
    }
};

module.exports = { connectTestDB, disconnectTestDB, clearDB, TEST_DB_URI };
