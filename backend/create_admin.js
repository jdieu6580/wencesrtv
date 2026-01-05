const db = require('./src/database');
const bcrypt = require('bcrypt');

/**
 * Script de création rapide d'un compte administrateur.
 * À utiliser uniquement pour l'initialisation du système.
 */
const createAdmin = async () => {
    const email = 'admin@securiti-phone.com'; // À personnaliser
    const password = 'admin'; // À CHANGER IMPÉRATIVEMENT EN PRODUCTION
    const fullName = 'Administrateur Système';

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO users (email, password, role, fullName, status) VALUES (?, ?, 'admin', ?, 'active')`;

        db.run(sql, [email, hashedPassword, fullName], function (err) {
            if (err) {
                if (err.message.includes('UNIQUE constraint failed')) {
                    console.log("ℹ️ Un administrateur avec cet email existe déjà.");
                } else {
                    console.error("❌ Erreur lors de la création de l'admin:", err.message);
                }
            } else {
                console.log("✅ Administrateur créé avec succès !");
                console.log(`📧 Email: ${email}`);
                console.log(`🔑 Mot de passe: ${password}`);
            }
            db.close();
        });
    } catch (error) {
        console.error("❌ Erreur de hachage:", error);
    }
};

createAdmin();
