const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const colors = require('colors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require('helmet');
const { xss } = require('express-xss-sanitizer');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');
const cors = require('cors');
const swaggerUI = require('swagger-ui-express');
const YAML = require('yamljs');
const fileupload = require('express-fileupload');
const compression = require('compression');
const logger = require('./utils/logger');
const requestTiming = require('./middleware/requestTiming');
const requestId = require('./middleware/requestId');

// Load env vars
dotenv.config({ path: './config/config.env' });

// Connect to database
const connectDB = require('./config/db');
if (process.env.NODE_ENV !== 'test') {
    connectDB().catch(err => {
        console.log(`Database connection failed, but server will continue starting for documentation: ${err.message}`.red);
    });
}

// Route files
const auth = require('./routes/auth');
const products = require('./routes/products');
const reviews = require('./routes/reviews');
const orders = require('./routes/orders');
const analytics = require('./routes/analytics');
const users = require('./routes/users');

const app = express();

app.set('trust proxy', 1);

// Compression
app.use(compression());

// Request ID
app.use(requestId);

// Body parser with size limit
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// File uploading
app.use(fileupload({
    limits: { fileSize: parseInt(process.env.MAX_FILE_UPLOAD) || 1000000 },
    createParentPath: true
}));

// Set static folder
app.use(express.static(path.join(__dirname, 'public')));

// Request timing (before other middleware)
app.use(requestTiming);

// Dev logging middleware
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// --- SECURITY ENGINE ---
app.use(mongoSanitize());
app.use(helmet());
app.use(xss());
app.use(hpp());

// CORS - allowlist from env, default to localhost dev origins
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:5000')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);

app.use(cors({
    origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        if (allowedOrigins.includes(origin)) return cb(null, true);
        return cb(new Error('CORS: origin not allowed'));
    },
    credentials: true
}));

// Global rate limiter (relaxed, skip health checks and test mode)
if (process.env.NODE_ENV !== 'test') {
    const limiter = rateLimit({
        windowMs: 10 * 60 * 1000,
        max: 100,
        skip: (req) => req.url.startsWith('/api/v1/health')
    });
    app.use(limiter);
}

// Health checks
app.get('/api/v1/health/live', (req, res) => {
    res.status(200).json({ success: true, status: 'alive' });
});

app.get('/api/v1/health/ready', async (req, res) => {
    const checks = {
        database: 'ok',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        timestamp: new Date().toISOString(),
    };

    try {
        const mongoose = require('mongoose');
        await mongoose.connection.db.admin().ping();
        checks.database = 'ok';
    } catch (err) {
        checks.database = 'error';
        return res.status(503).json({ success: false, checks });
    }

    res.status(200).json({ success: true, checks });
});

// Legacy health check (backward compatible)
app.get('/api/v1/health', (req, res) => {
    res.status(200).json({
        success: true,
        env: process.env.NODE_ENV,
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// --- SWAGGER DOCUMENTATION ---
const swaggerDocument = YAML.load('./swagger.yaml');
app.use('/api-docs', swaggerUI.serve, swaggerUI.setup(swaggerDocument));

// Mount routers
app.use('/api/v1/auth', auth);
app.use('/api/v1/products', products);
app.use('/api/v1/reviews', reviews);
app.use('/api/v1/orders', orders);
app.use('/api/v1/analytics', analytics);
app.use('/api/v1/users', users);

// Error handler must be last
app.use(require('./middleware/error'));

const PORT = process.env.PORT || 5000;

let server;
if (process.env.NODE_ENV !== 'test') {
    server = app.listen(PORT, () => {
        console.log(
            `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold
        );
    });
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.log(`Error: ${err.message}`.red);
    if (server) {
        server.close(() => process.exit(1));
    } else {
        process.exit(1);
    }
});

// Graceful shutdown
const shutdown = (signal) => {
    console.log(`${signal} received. Closing server...`.yellow);
    if (server) {
        server.close(() => {
            console.log('HTTP server closed.'.yellow);
            process.exit(0);
        });
    } else {
        process.exit(0);
    }
};
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = app;
