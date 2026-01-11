const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const config = require('./config/config');
const errorHandler = require('./middlewares/errorMiddleware');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Database check (Side-effect import)
require('./database');

// Routes Import
const authRoutes = require('./routes/auth.routes');
const imeiRoutes = require('./routes/imei.routes');
const reportRoutes = require('./routes/report.routes');
const checkRoutes = require('./routes/check.routes');
const adminRoutes = require('./routes/admin.routes');
const contactRoutes = require('./routes/contact.routes');
const registrationRoutes = require('./routes/registration.routes');
const paymentRoutes = require('./routes/payment.routes');
const adminConfigRoutes = require('./routes/adminConfig.routes');

const app = express();

// Security Middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" } // Allow images from uploads
}));

// Logging Middleware (only in development)
if (!config.IS_PRODUCTION) {
    app.use(morgan('dev'));
}

// CORS Configuration
app.use(cors({
    origin: config.CORS_ORIGIN,
    credentials: true
}));

app.use(express.json());

// Serve uploads as static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rate Limiting - More restrictive for auth endpoints
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 requests per window for auth
    message: { message: "Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes." }
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: { message: "Too many requests, please try again later." }
});

// Apply rate limiters
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/', apiLimiter);

// Routes Use
app.use('/api/auth', authRoutes);
app.use('/api/imei', imeiRoutes);
app.use('/api/report', reportRoutes);
app.use('/api/check', checkRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/registration', registrationRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/config', adminConfigRoutes);

// Base route
app.get('/', (req, res) => {
    res.json({ message: 'Securiti-Phone API is running...', env: process.env.NODE_ENV });
});

// Error handling middleware
app.use(errorHandler);

// Start Server
app.listen(config.PORT, () => {
    console.log(`Server running on port ${config.PORT}`);
});
