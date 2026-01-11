const db = require('../database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config/config');

// Register (Technician)
exports.register = async (req, res) => {
    const { email, password, fullName, phone, patente } = req.body;

    if (!email || !password || !fullName || !phone) {
        return res.status(400).json({ message: 'Tous les champs (Email, Mot de passe, Nom, Téléphone) sont requis' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO users (email, password, role, fullName, phone, patente) VALUES (?, ?, ?, ?, ?, ?)`;
        const params = [email, hashedPassword, 'tech', fullName, phone, patente || null];

        db.run(sql, params, function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    return res.status(400).json({ message: 'Cet email est déjà utilisé' });
                }
                return res.status(500).json({ message: 'Erreur base de données', error: err.message });
            }
            res.status(201).json({ message: 'Compte créé avec succès', userId: this.lastID });
        });
    } catch (error) {
        res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
};

// Login
exports.login = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email et mot de passe requis' });
    }

    db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, user) => {
        if (err) return res.status(500).json({ message: 'Erreur base de données' });
        if (!user) return res.status(401).json({ message: 'Identifiants invalides' });

        if (user.status !== 'active') {
            return res.status(403).json({ message: 'Compte suspendu ou inactif' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Identifiants invalides' });

        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email },
            config.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            message: 'Connexion réussie',
            token,
            user: { id: user.id, email: user.email, role: user.role, fullName: user.fullName }
        });
    });
};

// Get Me (Profile)
exports.getMe = (req, res) => {
    db.get(`SELECT id, email, role, fullName, phone, patente, is_certified, status, created_at FROM users WHERE id = ?`, [req.user.id], (err, user) => {
        if (err || !user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
        res.json(user);
    });
};

const crypto = require('crypto');

// 🔹 Forgot Password
exports.forgotPassword = (req, res) => {
    const { email } = req.body;

    db.get('SELECT id FROM users WHERE email = ?', [email], (err, user) => {
        if (err || !user) {
            return res.status(404).json({ message: 'Aucun compte associé à cet email' });
        }

        // Generate Token
        const token = crypto.randomBytes(20).toString('hex');
        const expires = Date.now() + 3600000; // 1 hour

        db.run(
            'UPDATE users SET reset_password_token = ?, reset_password_expires = ? WHERE id = ?',
            [token, expires, user.id],
            (err) => {
                if (err) return res.status(500).json({ message: 'Erreur base de données' });

                // IN A REAL APP: Send Email Here
                if (process.env.NODE_ENV === 'development') {
                    // Keep minimal but safe logging or just nothing
                }
                res.json({
                    message: 'Un lien de réinitialisation a été envoyé à votre email (simulé - voir console)',
                    devToken: token // Only for dev convenience
                });
            }
        );
    });
};

// 🔹 Reset Password
exports.resetPassword = async (req, res) => {
    const { token, newPassword } = req.body;

    db.get(
        'SELECT id FROM users WHERE reset_password_token = ? AND reset_password_expires > ?',
        [token, Date.now()],
        async (err, user) => {
            if (err || !user) {
                return res.status(400).json({ message: 'Jeton invalide ou expiré' });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);

            db.run(
                'UPDATE users SET password = ?, reset_password_token = NULL, reset_password_expires = NULL WHERE id = ?',
                [hashedPassword, user.id],
                (err) => {
                    if (err) return res.status(500).json({ message: 'Erreur lors de la mise à jour du mot de passe' });
                    res.json({ message: 'Mot de passe réinitialisé avec succès' });
                }
            );
        }
    );
};

// 🔹 Update Profile
exports.updateProfile = (req, res) => {
    const { fullName, phone } = req.body;
    const userId = req.user.id;

    db.run(
        'UPDATE users SET fullName = ?, phone = ? WHERE id = ?',
        [fullName, phone, userId],
        (err) => {
            if (err) return res.status(500).json({ message: 'Erreur de mise à jour' });
            res.json({ success: true, message: 'Profil mis à jour', user: { fullName, phone } });
        }
    );
};

// 🔹 Change Password (Authenticated)
exports.changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    db.get('SELECT password FROM users WHERE id = ?', [userId], async (err, row) => {
        if (err || !row) return res.status(404).json({ message: 'Utilisateur introuvable' });

        const isMatch = await bcrypt.compare(currentPassword, row.password);
        if (!isMatch) return res.status(400).json({ message: 'Mot de passe actuel incorrect' });

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        db.run('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId], (err) => {
            if (err) return res.status(500).json({ message: 'Erreur serveur' });
            res.json({ success: true, message: 'Mot de passe modifié avec succès' });
        });
    });
};
