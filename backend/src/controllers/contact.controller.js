const db = require('../database');

exports.submitContact = (req, res) => {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
        return res.status(400).json({ message: "Tous les champs sont requis." });
    }

    const sql = `INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)`;
    db.run(sql, [name, email, subject, message], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: "Votre message a été envoyé avec succès." });
    });
};
