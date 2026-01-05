const bcrypt = require('bcrypt');
const crypto = require('crypto');

/**
 * Hash a string using bcrypt with low salt rounds for comparison purposes
 * @param {string} value - Value to hash
 * @returns {Promise<string>} - Hashed value
 */
exports.hashForComparison = async (value) => {
    if (!value || typeof value !== 'string') {
        throw new Error('Invalid value for hashing');
    }
    // Use 4 rounds for faster hashing while maintaining some security
    // This allows for comparison while protecting the original value
    const normalized = value.trim().toLowerCase();
    return bcrypt.hash(normalized, 4);
};

/**
 * Compare a plain value with a hashed value
 * @param {string} plainValue - Plain text value
 * @param {string} hashedValue - Hashed value
 * @returns {Promise<boolean>} - True if match
 */
exports.compareHash = async (plainValue, hashedValue) => {
    if (!plainValue || !hashedValue) return false;
    const normalized = plainValue.trim().toLowerCase();
    return bcrypt.compare(normalized, hashedValue);
};

/**
 * Generate a unique registration token
 * @returns {string} - UUID v4 token
 */
exports.generateRegistrationToken = () => {
    return crypto.randomUUID();
};

/**
 * Hash multiple values and return object
 * @param {object} data - Object with values to hash
 * @returns {Promise<object>} - Object with hashed values
 */
exports.hashRegistrationData = async (data) => {
    const { firstName, lastName } = data;

    return {
        first_name_hash: await exports.hashForComparison(firstName),
        last_name_hash: await exports.hashForComparison(lastName),
        registration_token: exports.generateRegistrationToken()
    };
};

/**
 * Verify registration data matches hashed values
 * @param {object} plainData - Plain text data
 * @param {object} hashedData - Hashed data from database
 * @returns {Promise<boolean>} - True if all match
 */
exports.verifyRegistrationData = async (plainData, hashedData) => {
    const { firstName, lastName } = plainData;
    const { first_name_hash, last_name_hash } = hashedData;

    const firstNameMatch = await exports.compareHash(firstName, first_name_hash);
    const lastNameMatch = await exports.compareHash(lastName, last_name_hash);

    return firstNameMatch && lastNameMatch;
};
