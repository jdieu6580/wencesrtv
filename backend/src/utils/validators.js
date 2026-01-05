const db = require('../database');

/**
 * IMEI Validation using Luhn Algorithm (Mod 10)
 * @param {string} imei - 15 digit IMEI number
 * @returns {boolean} - true if valid, false otherwise
 */
exports.validateIMEI = (imei) => {
    if (!imei || typeof imei !== 'string') return false;

    // Remove any non-digit characters
    const cleaned = imei.replace(/\D/g, '');

    // IMEI must be exactly 15 digits
    if (cleaned.length !== 15) return false;

    // Luhn algorithm
    let sum = 0;
    let shouldDouble = false;

    // Process from right to left
    for (let i = cleaned.length - 1; i >= 0; i--) {
        let digit = parseInt(cleaned[i]);

        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }

        sum += digit;
        shouldDouble = !shouldDouble;
    }

    return sum % 10 === 0;
};

/**
 * Sanitize string input to prevent SQL injection
 * @param {string} input
 * @returns {string}
 */
exports.sanitizeString = (input) => {
    if (typeof input !== 'string') return input;
    return input.replace(/['"\\]/g, '');
};

/**
 * Validate email format
 * @param {string} email
 * @returns {boolean}
 */
exports.validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate phone number (Supports International and Local formats)
 * @param {string} phone
 * @returns {boolean}
 */
exports.validatePhone = (phone) => {
    // Accept formats: +221771234567, 771234567, 00221..., etc.
    // Minimum 8 digits, maximum 15
    const cleaned = phone.replace(/[^\d+]/g, '');
    const phoneRegex = /^\+?(\d{8,15})$/;
    return phoneRegex.test(cleaned);
};

/**
 * Check if IMEI exists in database
 * @param {string} imei
 * @returns {Promise<boolean>}
 */
exports.imeiExists = (imei) => {
    return new Promise((resolve, reject) => {
        const sql = `SELECT id FROM imei WHERE imei_confirmed = ? OR imei_1 = ? OR imei_2 = ? LIMIT 1`;
        db.get(sql, [imei, imei, imei], (err, row) => {
            if (err) reject(err);
            resolve(!!row);
        });
    });
};

/**
 * Standardized error response format
 * @param {boolean} success
 * @param {string} message
 * @param {any} data
 * @param {string} error
 * @returns {object}
 */
exports.formatResponse = (success, message, data = null, error = null) => {
    const response = { success, message };
    if (data !== null) response.data = data;
    if (error !== null) response.error = error;
    return response;
};
