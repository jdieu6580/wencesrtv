const db = require('../database');
const { validationResult } = require('express-validator');
const { isPaymentEnabled } = require('../utils/paymentUtils');
const fs = require('fs');
const path = require('path');

// Helper to log admin actions
const logAction = (adminId, action, details) => {
    db.run('INSERT INTO activity_logs (admin_id, action, details) VALUES (?, ?, ?)', [adminId, action, details]);
};

// 🔹 1. Create Report (Public or Tech)
exports.createReport = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    // Pre-fetch payment status to avoid async issues in callbacks
    const paymentActive = await isPaymentEnabled();

    const { imei_confirmed, imei_2, model, event_date, location, description, full_name, email, phone, address, type } = req.body;
    const image_path = req.file ? `/uploads/${req.file.filename}` : null;

    // Check for duplicate
    const checkSql = `SELECT id FROM reports WHERE imei_confirmed = ? OR imei_2 = ? ${imei_2 ? 'OR imei_confirmed = ? OR imei_2 = ?' : ''} LIMIT 1`;
    const checkParams = imei_2 ? [imei_confirmed, imei_confirmed, imei_2, imei_2] : [imei_confirmed, imei_confirmed];

    db.get(checkSql, checkParams, (err, existing) => {
        if (err) return res.status(500).json({ error: err.message });
        if (existing) return res.status(400).json({ message: "Cet appareil a déjà fait l'objet d'un signalement." });

        const sql = `INSERT INTO reports (imei_confirmed, imei_2, model, event_date, location, description, image_path, full_name, email, phone, address, type, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        const params = [imei_confirmed, imei_2 || null, model, event_date, location, description, image_path, full_name, email || null, phone, address || null, type || 'stolen', 'pending'];

        db.run(sql, params, function (err) {
            if (err) return res.status(500).json({ message: 'Error creating report', error: err.message });
            const reportId = this.lastID;

            // 🔹 MODIFIED FOR PAYMENT: Defer blacklist addition until payment.
            // If type is stolen, we require payment.

            if (!type || type === 'stolen') {
                if (!paymentActive) {
                    // Free Mode: Immediate Blacklist
                    const imeiSql = `INSERT INTO imei (imei_confirmed, imei_2, status) 
                                      VALUES (?, ?, 'stolen') 
                                      ON CONFLICT(imei_confirmed) DO UPDATE SET status='stolen', imei_2=excluded.imei_2`;
                    db.run(imeiSql, [imei_confirmed, imei_2 || null]);

                    return res.status(201).json({
                        message: 'Signalement enregistré avec succès (Mode Gratuit).',
                        paymentRequired: false,
                        id: reportId
                    });
                }

                db.get("SELECT value FROM system_settings WHERE key = 'price_report'", (err, row) => {
                    const amount = row ? parseInt(row.value) : 100;
                    res.status(201).json({
                        message: 'Signalement initié. Veuillez procéder au paiement.',
                        paymentRequired: true,
                        data: {
                            reportId,
                            serviceType: 'report',
                            amount: amount
                        }
                    });
                });
            } else {
                // Found/Other might be free? For now let's assume they are free or handled differently.
                // If "found", maybe we don't blacklist?
                // Original logic: "if (!type || type === 'stolen')" was the only condition to blacklist.
                // So "found" report just stays in reports table.

                res.status(201).json({ message: 'Report submitted successfully', id: reportId });
            }
        });
    });
};

// 🔹 2. Admin: Get All Reports
exports.getAllReports = (req, res) => {
    db.all(`SELECT * FROM reports ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(rows);
    });
};

// 🔹 3. Admin: Update Report (Full Edit)
exports.updateReport = (req, res) => {
    const { id } = req.params;
    const { imei_confirmed, imei_2, model, description, status } = req.body;

    db.run('UPDATE reports SET imei_confirmed = ?, imei_2 = ?, model = ?, description = ?, status = ? WHERE id = ?',
        [imei_confirmed, imei_2, model, description, status, id], function (err) {
            if (err) return res.status(500).json({ error: err.message });

            // Sync IMEI Status
            const newImeiStatus = (status === 'resolved') ? 'clean' : 'stolen';
            const imeis = [imei_confirmed, imei_2].filter(i => i && i.toString().trim() !== '');

            if (imeis.length > 0) {
                const placeholders = imeis.map(() => '?').join(',');
                const updateSql = `UPDATE imei SET status = ? WHERE imei_confirmed IN (${placeholders}) OR imei_1 IN (${placeholders}) OR imei_2 IN (${placeholders})`;
                db.run(updateSql, [newImeiStatus, ...imeis, ...imeis, ...imeis], () => {
                    logAction(req.user.id, 'UPDATE_REPORT', `Updated report ${id} (Status: ${status})`);
                    res.json({ message: "Signalement mis à jour et synchronisé" });
                });
            } else {
                res.json({ message: "Signalement mis à jour" });
            }
        });
};

// 🔹 4. Admin: Partial Update (Status Only)
exports.updateStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    db.get('SELECT imei_confirmed, imei_2 FROM reports WHERE id = ?', [id], (err, report) => {
        if (err || !report) return res.status(500).json({ message: 'Report not found' });

        db.run(`UPDATE reports SET status = ? WHERE id = ?`, [status, id], function (err) {
            if (err) return res.status(500).json({ message: 'Database error' });

            const imeis = [report.imei_confirmed, report.imei_2].filter(i => i && i.toString().trim() !== '');
            if (imeis.length > 0) {
                const placeholders = imeis.map(() => '?').join(',');
                if (status === 'resolved') {
                    db.run(`DELETE FROM imei WHERE imei_confirmed IN (${placeholders}) OR imei_1 IN (${placeholders}) OR imei_2 IN (${placeholders})`, [...imeis, ...imeis, ...imeis], () => {
                        // Also set device registration status to 'registered' (Sain)
                        db.run(`UPDATE device_registrations SET status = 'registered' WHERE imei_confirmed IN (${placeholders}) OR imei_1 IN (${placeholders}) OR imei_2 IN (${placeholders})`, [...imeis, ...imeis, ...imeis], () => {
                            res.json({ message: "Signalement résolu, retiré de la liste noire et statut appareil rétabli à 'Sain'", synced: true });
                        });
                    });
                } else {
                    db.run(`UPDATE imei SET status = 'stolen' WHERE imei_confirmed IN (${placeholders}) OR imei_1 IN (${placeholders}) OR imei_2 IN (${placeholders})`, [...imeis, ...imeis, ...imeis], () => {
                        res.json({ message: "Statut mis à jour (stolen)", synced: true });
                    });
                }
            } else {
                res.json({ message: "Statut mis à jour" });
            }
        });
    });
};

// 🔹 5. Admin: Delete Report (Absolute & Transactional Deletion)
exports.deleteReport = (req, res) => {
    const { id } = req.params;

    // 1. Fetch details to identify all related data before erasure
    db.get('SELECT imei_confirmed, imei_2, image_path FROM reports WHERE id = ?', [id], (err, report) => {
        if (err) return res.status(500).json({ error: "Erreur base de données" });
        if (!report) return res.status(404).json({ error: "Signalement non trouvé" });

        const { imei_confirmed, imei_2, image_path } = report;
        const imeis = [imei_confirmed, imei_2].filter(i => i && i.toString().trim() !== '');

        // 2. Atomic deletion of all database references
        db.serialize(() => {
            db.run('BEGIN TRANSACTION');

            // Delete the main report
            db.run('DELETE FROM reports WHERE id = ?', [id]);

            if (imeis.length > 0) {
                const placeholders = imeis.map(() => '?').join(',');
                // Remove from blacklist (updates stats automatically)
                db.run(`DELETE FROM imei WHERE imei_confirmed IN (${placeholders}) OR imei_1 IN (${placeholders}) OR imei_2 IN (${placeholders})`, [...imeis, ...imeis, ...imeis]);
                // Remove search history
                db.run(`DELETE FROM checks_history WHERE imei IN (${placeholders})`, imeis);
            }

            // Remove any activity logs referencing this report ID to ensure "no trace remains"
            db.run(`DELETE FROM activity_logs WHERE details LIKE ?`, [`%report ${id}%`]);

            db.run('COMMIT', (commitErr) => {
                if (commitErr) {
                    db.run('ROLLBACK');
                    return res.status(500).json({ error: "Erreur lors de la suppression définitive" });
                }

                // 3. Physical file cleanup
                if (image_path) {
                    const absolutePath = path.join(__dirname, '../../', image_path.startsWith('/') ? image_path.slice(1) : image_path);
                    fs.access(absolutePath, fs.constants.F_OK, (accErr) => {
                        if (!accErr) {
                            fs.unlink(absolutePath, (unLinkErr) => {
                                if (unLinkErr) console.error("File deletion failed:", absolutePath);
                            });
                        }
                    });
                }

                // Success response with proper status
                res.status(200).json({
                    message: "Suppression définitive réussie. L'appareil est à nouveau neutre et les statistiques ont été mises à jour."
                });
            });
        });
    });
};

// 🔹 6. Pro/Tech: Recent Stolen Alerts
exports.getRecentStolen = (req, res) => {
    db.all(`SELECT id, imei_confirmed, imei_2, model, location, event_date, created_at, status FROM reports WHERE type = 'stolen' AND created_at >= datetime('now', '-3 days') ORDER BY created_at DESC LIMIT 20`, [], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(rows);
    });
};
