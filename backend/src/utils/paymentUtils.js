const db = require('../database');

/**
 * Checks if payment system is enabled in system_settings.
 * @returns {Promise<boolean>}
 */
exports.isPaymentEnabled = () => {
    return new Promise((resolve, reject) => {
        db.get("SELECT value FROM system_settings WHERE key = 'payment_enabled'", (err, row) => {
            if (err) {
                console.error('Error checking payment status:', err);
                resolve(true); // Default to true (safe mode) or false? 
                // If DB fails, maybe default to true to avoid accidental free usage? 
                // But user wants to disable it. Let's default to false if row missing, but true if error?
                // Actually, if row is missing, default is false (0).
            }
            // Value is stored as string '0' or '1'
            if (row && row.value === '0') {
                resolve(false);
            } else {
                resolve(true);
            }
        });
    });
};
