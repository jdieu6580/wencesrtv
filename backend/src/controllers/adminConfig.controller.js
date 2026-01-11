const db = require('../database');

// Get all configs (Admin only)
exports.getConfigs = (req, res) => {
    db.all('SELECT key, value FROM system_settings', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        const settings = {};
        rows.forEach(row => {
            settings[row.key] = row.value;
        });

        // Mask secret key
        if (settings.fedapay_secret_key && settings.fedapay_secret_key.length > 10) {
            // settings.fedapay_secret_key_masked = settings.fedapay_secret_key.substring(0, 5) + '...' + settings.fedapay_secret_key.substring(settings.fedapay_secret_key.length - 4);
        }

        res.json({ success: true, data: settings });
    });
};

// Update configs
exports.updateConfigs = (req, res) => {
    const {
        fedapay_public_key,
        fedapay_secret_key,
        payment_enabled,
        price_verification,
        price_registration,
        price_report
    } = req.body;

    const updates = [];
    if (fedapay_public_key !== undefined) updates.push({ key: 'fedapay_public_key', value: fedapay_public_key });
    if (fedapay_secret_key !== undefined) updates.push({ key: 'fedapay_secret_key', value: fedapay_secret_key });
    if (payment_enabled !== undefined) updates.push({ key: 'payment_enabled', value: payment_enabled ? '1' : '0' });
    if (price_verification !== undefined) updates.push({ key: 'price_verification', value: price_verification });
    if (price_registration !== undefined) updates.push({ key: 'price_registration', value: price_registration });
    if (price_report !== undefined) updates.push({ key: 'price_report', value: price_report });

    if (updates.length === 0) {
        return res.status(400).json({ success: false, message: 'Aucune donnée à mettre à jour' });
    }

    const promises = updates.map(update => {
        return new Promise((resolve, reject) => {
            db.run('INSERT INTO system_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP',
                [update.key, update.value],
                (err) => err ? reject(err) : resolve()
            );
        });
    });

    Promise.all(promises)
        .then(() => {
            res.json({ success: true, message: 'Configuration mise à jour avec succès' });
        })
        .catch(err => {
            console.error('Update Config Error:', err);
            res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour' });
        });
};

// Public config (for frontend initialization)
exports.getPublicConfig = (req, res) => {
    const query = 'SELECT key, value FROM system_settings WHERE key IN ("fedapay_public_key", "payment_enabled")';
    db.all(query, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'System error' });
        }

        const config = {
            publicKey: '',
            paymentEnabled: false
        };

        rows.forEach(row => {
            if (row.key === 'fedapay_public_key') config.publicKey = row.value;
            if (row.key === 'payment_enabled') config.paymentEnabled = row.value === '1';
        });

        res.json({ success: true, config });
    });
};
