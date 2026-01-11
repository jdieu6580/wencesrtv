const db = require('../database');

// 🔹 1. Public Check (Quick check)
const { isPaymentEnabled } = require('../utils/paymentUtils');

// 🔹 1. Public Check (Quick check)
exports.checkImei = async (req, res) => {
    const { imei } = req.params;

    // Check if payment is enabled
    const paymentActive = await isPaymentEnabled();

    if (!paymentActive) {
        // Payment Disabled -> Bypass and return result immediately
        const sql = `SELECT i.status as imei_status, r.status as report_status, r.type as report_type, 
                           r.model, r.event_date, r.location, r.description, r.image_path
                    FROM imei i
                    LEFT JOIN (
                        SELECT * FROM reports 
                        WHERE imei_confirmed = ? OR imei_2 = ? 
                        ORDER BY created_at DESC LIMIT 1
                    ) r ON (i.imei_confirmed = r.imei_confirmed OR i.imei_confirmed = r.imei_2)
                    WHERE i.imei_confirmed = ? OR i.imei_1 = ? OR i.imei_2 = ?`;

        db.get(sql, [imei, imei, imei, imei, imei], (err, row) => {
            if (err) return res.status(500).json({ success: false, message: "Erreur base de données" });

            let finalStatus = row ? row.imei_status : 'clean';
            if (row && row.report_status === 'resolved') finalStatus = 'clean';
            if (row && row.imei_status === 'stolen') finalStatus = 'stolen';

            const result = {
                status: finalStatus,
                imei: imei,
                details: finalStatus === 'stolen' ? {
                    model: row.model,
                    event_date: row.event_date,
                    location: row.location,
                    description: row.description,
                    image: row.image_path
                } : null
            };

            return res.json({
                success: true,
                paymentRequired: false, // Bypass triggers frontend to show result immediately
                ...result
            });
        });
        return;
    }

    // Payment Enabled -> Gate it
    db.get("SELECT value FROM system_settings WHERE key = 'price_verification'", (err, row) => {
        const amount = row ? parseInt(row.value) : 50;
        res.json({
            success: true,
            paymentRequired: true,
            amount: amount,
            serviceType: 'verification',
            imei: imei,
            message: "Paiement requis pour vérifier cet IMEI."
        });
    });
};

// 🔹 2. Professional Verify & Log (Used in Tech Dashboard)
exports.verifyAndLog = (req, res) => {
    const { imei } = req.body;
    const userId = req.user.id;

    if (!imei) return res.status(400).json({ message: "IMEI requis" });

    // Reuse logic to determine status
    const sql = `SELECT status FROM imei WHERE imei_confirmed = ? OR imei_1 = ? OR imei_2 = ?`;
    db.get(sql, [imei, imei, imei], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });

        const status = row ? row.status : 'clean';

        // Log in history
        db.run('INSERT INTO checks_history (user_id, imei, result) VALUES (?, ?, ?)', [userId, imei, status], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ imei, status, timestamp: new Date() });
        });
    });
};

// 🔹 3. Tech: Get My History
exports.getHistory = (req, res) => {
    db.all('SELECT * FROM checks_history WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', [req.user.id], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// 🔹 4. Tech: Get Stats (Specific to currently logged-in technician)
exports.getTechStats = (req, res) => {
    const query = `
        SELECT COUNT(*) as total,
               SUM(CASE WHEN result = 'stolen' THEN 1 ELSE 0 END) as stolen,
               SUM(CASE WHEN result = 'clean' THEN 1 ELSE 0 END) as clean,
               MAX(created_at) as last_check
        FROM checks_history WHERE user_id = ?
    `;
    db.get(query, [req.user.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row || { total: 0, stolen: 0, clean: 0, last_check: null });
    });
};

// 🔹 5. Global: Get Stats (Admin type stats)
exports.getStats = (req, res) => {
    const sql = `SELECT 
        (SELECT COUNT(*) FROM reports) as total_imeis,
        (SELECT COUNT(*) FROM reports WHERE type='stolen') as stolen,
        (SELECT COUNT(*) FROM reports WHERE type='found') as found,
        (SELECT COUNT(*) FROM checks_history) as total_checks
    `;
    db.get(sql, [], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
};
