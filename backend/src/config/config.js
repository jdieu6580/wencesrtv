const dotenv = require('dotenv');

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
    PORT: process.env.PORT || 5001,
    JWT_SECRET: process.env.JWT_SECRET || 'dev_secret_key_123',
    DB_PATH: process.env.DB_PATH || './database.sqlite',
    CORS_ORIGIN: process.env.CORS_ORIGIN || (isProduction ? 'https://yourdomain.com' : 'http://localhost:3000'),
    NODE_ENV: process.env.NODE_ENV || 'development',
    IS_PRODUCTION: isProduction
};
