const db = require('../database');

// 🔹 Dashboard Stats
exports.getGlobalStats = (req, res) => {
    const queries = {
        total_imeis: "SELECT COUNT(*) as count FROM device_registrations",
        total_stolen: "SELECT COUNT(*) as count FROM reports WHERE type = 'stolen' AND status != 'resolved'",
        total_found: "SELECT COUNT(*) as count FROM reports WHERE type = 'found'",
        total_checks: "SELECT COUNT(*) as count FROM checks_history",
        total_techs: "SELECT COUNT(*) as count FROM users WHERE role = 'tech'"
    };

    const stats = {};
    let completed = 0;
    const keys = Object.keys(queries);

    keys.forEach(key => {
        db.get(queries[key], [], (err, row) => {
            stats[key] = row ? row.count : 0;
            completed++;
            if (completed === keys.length) {
                res.json(stats);
            }
        });
    });
};

// 🔹 Activity Logs
exports.getLogs = (req, res) => {
    db.all(`
        SELECT al.*, u.fullName as adminName 
        FROM activity_logs al 
        JOIN users u ON al.admin_id = u.id 
        ORDER BY al.created_at DESC LIMIT 100
    `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

// 🔹 Contact Management
exports.getContacts = (req, res) => {
    db.all("SELECT * FROM contacts ORDER BY created_at DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

exports.deleteContact = (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM contacts WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Message supprimé" });
    });
};

// 🔹 Blacklist Management (Direct IMEI control)
exports.getBlacklist = (req, res) => {
    db.all("SELECT * FROM imei ORDER BY created_at DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

exports.deleteBlacklistEntry = (req, res) => {
    const { id } = req.params;

    // Get details for logging before deletion
    db.get('SELECT imei_confirmed FROM imei WHERE id = ?', [id], (err, row) => {
        if (err || !row) return res.status(404).json({ message: "Entrée non trouvée" });

        db.run('DELETE FROM imei WHERE id = ?', [id], function (err) {
            if (err) return res.status(500).json({ error: err.message });

            // Log manually if needed
            db.run('INSERT INTO activity_logs (admin_id, action, details) VALUES (?, ?, ?)',
                [req.user.id, 'MANUAL_BLACKLIST_DELETE', `Deleted IMEI ${row.imei_confirmed} from blacklist`]);

            res.json({ message: "IMEI supprimé de la liste noire et statistiques mises à jour" });
        });
    });
};

// 🔹 Device Registrations Management
exports.getAllRegistrations = (req, res) => {
    db.all(`
        SELECT id, imei_1, imei_confirmed, imei_2, phone, email,
               purchase_price, purchase_location, purchase_date, store_npi,
               status, certificate_path, created_at, reported_at
        FROM device_registrations
        ORDER BY created_at DESC
    `, [], (err, rows) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erreur de base de données'
            });
        }
        res.json({
            success: true,
            data: rows
        });
    });
};

exports.getRegistrationById = (req, res) => {
    const { id } = req.params;

    db.get(`
        SELECT * FROM device_registrations WHERE id = ?
    `, [id], (err, row) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erreur de base de données'
            });
        }
        if (!row) {
            return res.status(404).json({
                success: false,
                message: 'Enregistrement non trouvé'
            });
        }
        res.json({
            success: true,
            data: row
        });
    });
};

exports.updateRegistration = (req, res) => {
    const { id } = req.params;
    const {
        imei_1, imei_confirmed, imei_2, phone, email,
        purchase_price, purchase_location, purchase_date, store_npi,
        status
    } = req.body;

    db.run(`
        UPDATE device_registrations
        SET imei_1 = ?, imei_confirmed = ?, imei_2 = ?, phone = ?, email = ?,
            purchase_price = ?, purchase_location = ?, purchase_date = ?, store_npi = ?,
            status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `, [
        imei_1, imei_confirmed, imei_2, phone, email,
        purchase_price, purchase_location, purchase_date, store_npi,
        status, id
    ], function (err) {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erreur lors de la mise à jour'
            });
        }

        // Log the action
        db.run('INSERT INTO activity_logs (admin_id, action, details) VALUES (?, ?, ?)',
            [req.user.id, 'REGISTRATION_UPDATE', `Updated registration ID ${id}`]);

        res.json({
            success: true,
            message: 'Enregistrement mis à jour avec succès'
        });
    });
};

exports.deleteRegistration = (req, res) => {
    const { id } = req.params;

    db.run('DELETE FROM device_registrations WHERE id = ?', [id], function (err) {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Erreur lors de la suppression'
            });
        }

        // Log the action
        db.run('INSERT INTO activity_logs (admin_id, action, details) VALUES (?, ?, ?)',
            [req.user.id, 'REGISTRATION_DELETE', `Deleted registration ID ${id}`]);

        res.json({
            success: true,
            message: 'Enregistrement supprimé avec succès'
        });
    });
};

// 🔹 Global History (Aggregated)
exports.getCombinedHistory = (req, res) => {
    const historyMap = new Map();

    const processRegistrations = new Promise((resolve, reject) => {
        db.all(`SELECT imei_1, imei_confirmed, imei_2, phone, email, status, created_at, purchase_location 
                FROM device_registrations`, [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows || []);
        });
    });

    const processReports = new Promise((resolve, reject) => {
        db.all(`SELECT imei_confirmed, imei_2, model, full_name, phone, status, type, created_at, location 
                FROM reports`, [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows || []);
        });
    });

    Promise.all([processRegistrations, processReports])
        .then(([registrations, reports]) => {
            // 1. Process Registrations
            registrations.forEach(reg => {
                const imei = reg.imei_confirmed || reg.imei_1;
                if (!imei) return;

                historyMap.set(imei, {
                    imei: imei,
                    imei_2: reg.imei_2,
                    source: 'Enregistré (Propriétaire)',
                    status: reg.status, // registered, stolen, clean
                    date: reg.created_at,
                    details: {
                        phone: reg.phone,
                        email: reg.email,
                        location: reg.purchase_location
                    },
                    report_info: null
                });
            });

            // 2. Process Reports (Merge or Add)
            reports.forEach(report => {
                const imei = report.imei_confirmed;
                if (!imei) return;

                if (historyMap.has(imei)) {
                    // Update existing entry with report info
                    const entry = historyMap.get(imei);
                    entry.status = report.status === 'resolved' ? 'RÉSOLU' : (report.type === 'stolen' ? 'VOLÉ' : 'TROUVÉ');
                    entry.report_info = {
                        date: report.created_at,
                        type: report.type,
                        status: report.status,
                        declarant: report.full_name,
                        location: report.location
                    };
                    // If reported more recently, update main date for sorting? 
                    // User wants "History", usually sorted by latest activity.
                    if (new Date(report.created_at) > new Date(entry.date)) {
                        entry.date = report.created_at;
                    }
                } else {
                    // New entry from report only
                    historyMap.set(imei, {
                        imei: imei,
                        imei_2: report.imei_2,
                        source: 'Signalement',
                        status: report.status === 'resolved' ? 'RÉSOLU' : (report.type === 'stolen' ? 'VOLÉ' : 'TROUVÉ'),
                        date: report.created_at,
                        details: {
                            phone: report.phone,
                            email: null,
                            location: report.location,
                            model: report.model
                        },
                        report_info: {
                            date: report.created_at,
                            type: report.type,
                            status: report.status,
                            declarant: report.full_name
                        }
                    });
                }
            });

            // Convert to array and sort
            const historyArray = Array.from(historyMap.values()).sort((a, b) => {
                return new Date(b.date) - new Date(a.date);
            });

            res.json(historyArray);
        })
        .catch(err => {
            console.error("History Error:", err);
            res.status(500).json({ message: "Erreur lors de la récupération de l'historique" });
        });
};
