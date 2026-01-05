const db = require('../database');

// Helper to log admin actions
const logAction = (adminId, action, details) => {
    db.run('INSERT INTO activity_logs (admin_id, action, details) VALUES (?, ?, ?)', [adminId, action, details]);
};

// 🔹 User Management (Technicians)
exports.getAllUsers = (req, res) => {
    db.all("SELECT id, email, role, fullName, phone, patente, is_certified, status, created_at FROM users WHERE role != 'admin'", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
};

exports.updateUser = (req, res) => {
    const { id } = req.params;
    const { fullName, phone, patente, is_certified, status } = req.body;
    db.run('UPDATE users SET fullName = ?, phone = ?, patente = ?, is_certified = ?, status = ? WHERE id = ?',
        [fullName, phone, patente, is_certified, status, id], function (err) {
            if (err) return res.status(500).json({ error: err.message });
            logAction(req.user.id, 'UPDATE_USER', `Updated user ${id} (Status: ${status}, Cert: ${is_certified})`);
            res.json({ message: "Utilisateur mis à jour" });
        });
};

exports.deleteUser = (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM users WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        logAction(req.user.id, 'DELETE_USER', `Deleted tech ${id}`);
        res.json({ message: "Utilisateur supprimé" });
    });
};
