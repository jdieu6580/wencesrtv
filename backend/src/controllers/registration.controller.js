const db = require('../database');
const { validateIMEI } = require('../utils/validators');
const { hashRegistrationData, verifyRegistrationData, generateRegistrationToken } = require('../utils/hash');

// 🔹 1. Register Device (No Account Required)
exports.registerDevice = async (req, res) => {
    const {
        imei_confirmed,
        imei_1,
        imei_2,
        firstName,
        lastName,
        phone,
        email,
        purchasePrice,
        purchaseLocation,
        purchaseDate,
        storeNpi
    } = req.body;

    // Validation
    if (!imei_confirmed || !imei_1 || !firstName || !lastName || !phone || !email || !purchasePrice || !purchaseLocation || !purchaseDate) {
        console.log('Registration validation failed. Missing fields:', {
            imei_confirmed: !!imei_confirmed,
            imei_1: !!imei_1,
            firstName: !!firstName,
            lastName: !!lastName,
            phone: !!phone,
            email: !!email,
            purchasePrice: !!purchasePrice,
            purchaseLocation: !!purchaseLocation,
            purchaseDate: !!purchaseDate
        });
        return res.status(400).json({
            success: false,
            message: 'Tous les champs obligatoires doivent être remplis (IMEI Confirmé, IMEI 1, Nom, Prénom, Téléphone, Email, Prix, Lieu, Date)'
        });
    }

    // Validate IMEI format
    if (!validateIMEI(imei_confirmed)) {
        console.log(`IMEI Validation failed for: "${imei_confirmed}" (Length: ${imei_confirmed ? imei_confirmed.length : 0})`);
        return res.status(400).json({
            success: false,
            message: 'IMEI invalide. Veuillez vérifier le numéro IMEI (15 chiffres valides).'
        });
    }

    // Validate price
    if (isNaN(purchasePrice) || parseFloat(purchasePrice) <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Prix d\'achat invalide'
        });
    }

    // Validate date (not in future)
    const purchaseDateObj = new Date(purchaseDate);
    if (purchaseDateObj > new Date()) {
        return res.status(400).json({
            success: false,
            message: 'La date d\'achat ne peut pas être dans le futur'
        });
    }

    try {
        // Check if IMEI already registered
        const existingReg = await new Promise((resolve, reject) => {
            db.get(
                'SELECT id FROM device_registrations WHERE imei_confirmed = ? OR imei_1 = ? OR imei_2 = ?',
                [imei_confirmed, imei_confirmed, imei_confirmed],
                (err, row) => {
                    if (err) reject(err);
                    resolve(row);
                }
            );
        });

        if (existingReg) {
            return res.status(400).json({
                success: false,
                message: 'Cet IMEI est déjà enregistré dans le système'
            });
        }

        // Hash sensitive data
        const hashedData = await hashRegistrationData({ firstName, lastName });

        // Insert registration
        const sql = `INSERT INTO device_registrations 
            (imei_confirmed, imei_1, imei_2, first_name_hash, last_name_hash, phone, email,
             purchase_price, purchase_location, purchase_date, store_npi, registration_token) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        db.run(sql, [
            imei_confirmed,
            imei_1,
            imei_2 || null,
            hashedData.first_name_hash,
            hashedData.last_name_hash,
            phone,
            email,
            parseFloat(purchasePrice),
            purchaseLocation,
            purchaseDate,
            storeNpi || null,
            hashedData.registration_token
        ], async function (err) {
            if (err) {
                console.error('Registration error:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Erreur lors de l\'enregistrement'
                });
            }

            const registrationId = this.lastID;

            // Generate PDF certificate
            try {
                const { generateRegistrationCertificate } = require('../utils/pdfGenerator');
                const path = require('path');

                const certificateFileName = `certificate-${registrationId}-${Date.now()}.pdf`;
                const certificatePath = path.join('uploads', 'certificates', certificateFileName);
                const fullPath = path.join(__dirname, '..', '..', certificatePath);

                await generateRegistrationCertificate({
                    id: registrationId,
                    imei_1,
                    imei_confirmed,
                    imei_2,
                    firstName,
                    lastName,
                    phone,
                    email,
                    purchasePrice,
                    purchaseLocation,
                    purchaseDate,
                    storeNpi,
                    token: hashedData.registration_token
                }, fullPath);

                // Update registration with certificate path
                db.run(
                    'UPDATE device_registrations SET certificate_path = ? WHERE id = ?',
                    [certificatePath, registrationId],
                    (updateErr) => {
                        if (updateErr) {
                            console.error('Failed to update certificate path:', updateErr);
                        }
                    }
                );

                res.status(201).json({
                    success: true,
                    message: 'Appareil enregistré avec succès',
                    data: {
                        registrationId,
                        token: hashedData.registration_token,
                        imei: imei_confirmed,
                        certificatePath: `/api/registration/certificate/${registrationId}`
                    }
                });
            } catch (pdfError) {
                console.error('PDF generation error:', pdfError);
                // Still return success even if PDF fails
                res.status(201).json({
                    success: true,
                    message: 'Appareil enregistré avec succès (certificat en cours de génération)',
                    data: {
                        registrationId,
                        token: hashedData.registration_token,
                        imei: imei_confirmed
                    }
                });
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur serveur lors de l\'enregistrement'
        });
    }
};

// 🔹 2. Retrieve Registration
exports.retrieveRegistration = async (req, res) => {
    const { firstName, lastName, purchasePrice, purchaseDate, storeNpi } = req.body;

    if (!firstName || !lastName || !purchasePrice || !purchaseDate) {
        return res.status(400).json({
            success: false,
            message: 'Tous les champs sont requis pour la recherche'
        });
    }

    try {
        // Build query based on whether NPI is provided
        let sql = `SELECT * FROM device_registrations WHERE purchase_price = ? AND purchase_date = ?`;
        let params = [parseFloat(purchasePrice), purchaseDate];

        if (storeNpi) {
            sql += ` AND store_npi = ?`;
            params.push(storeNpi);
        }

        const registrations = await new Promise((resolve, reject) => {
            db.all(sql, params, (err, rows) => {
                if (err) reject(err);
                resolve(rows || []);
            });
        });

        if (registrations.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Aucun enregistrement trouvé avec ces informations'
            });
        }

        // Verify name hashes
        for (const reg of registrations) {
            const isMatch = await verifyRegistrationData(
                { firstName, lastName },
                { first_name_hash: reg.first_name_hash, last_name_hash: reg.last_name_hash }
            );

            if (isMatch) {
                // Return non-sensitive data
                return res.json({
                    success: true,
                    message: 'Enregistrement retrouvé',
                    data: {
                        id: reg.id,
                        token: reg.registration_token,
                        imei: reg.imei_confirmed,
                        purchaseLocation: reg.purchase_location,
                        purchaseDate: reg.purchase_date,
                        status: reg.status,
                        registeredAt: reg.created_at,
                        reportedAt: reg.reported_at
                    }
                });
            }
        }

        res.status(404).json({
            success: false,
            message: 'Aucun enregistrement trouvé avec ces informations'
        });
    } catch (error) {
        console.error('Retrieval error:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la recherche'
        });
    }
};

// 🔹 3. Report as Stolen (Quick Report)
exports.reportStolen = async (req, res) => {
    const { token, description, location } = req.body;

    if (!token) {
        return res.status(400).json({
            success: false,
            message: 'Token d\'enregistrement requis'
        });
    }

    try {
        // Find registration
        const registration = await new Promise((resolve, reject) => {
            db.get(
                'SELECT * FROM device_registrations WHERE registration_token = ?',
                [token],
                (err, row) => {
                    if (err) reject(err);
                    resolve(row);
                }
            );
        });

        if (!registration) {
            return res.status(404).json({
                success: false,
                message: 'Enregistrement non trouvé'
            });
        }

        if (registration.status === 'reported_stolen') {
            return res.status(400).json({
                success: false,
                message: 'Cet appareil a déjà été signalé comme volé'
            });
        }

        // Create theft report
        const reportSql = `INSERT INTO reports 
            (imei_confirmed, imei_2, model, event_date, location, description, 
             full_name, phone, type, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'stolen', 'pending')`;

        const reportId = await new Promise((resolve, reject) => {
            db.run(reportSql, [
                registration.imei_confirmed,
                registration.imei_2,
                'Enregistrement pré-existant',
                new Date().toISOString().split('T')[0],
                location || registration.purchase_location,
                description || 'Signalement automatique depuis enregistrement pré-existant',
                'Propriétaire enregistré',
                'N/A'
            ], function (err) {
                if (err) reject(err);
                resolve(this.lastID);
            });
        });

        // Add to IMEI blacklist
        const imeiSql = `INSERT INTO imei (imei_confirmed, imei_2, status) 
            VALUES (?, ?, 'stolen') 
            ON CONFLICT(imei_confirmed) DO UPDATE SET status='stolen', imei_2=excluded.imei_2`;

        await new Promise((resolve, reject) => {
            db.run(imeiSql, [registration.imei_confirmed, registration.imei_2 || null], (err) => {
                if (err) reject(err);
                resolve();
            });
        });

        // Update registration status
        await new Promise((resolve, reject) => {
            db.run(
                `UPDATE device_registrations 
                 SET status = 'reported_stolen', reported_at = CURRENT_TIMESTAMP, report_id = ? 
                 WHERE id = ?`,
                [reportId, registration.id],
                (err) => {
                    if (err) reject(err);
                    resolve();
                }
            );
        });

        res.json({
            success: true,
            message: 'Appareil signalé comme volé avec succès',
            data: {
                reportId,
                imei: registration.imei_confirmed,
                status: 'reported_stolen'
            }
        });
    } catch (error) {
        console.error('Report stolen error:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du signalement'
        });
    }
};

// 🔹 4. Verify Registration by Token
exports.verifyRegistration = (req, res) => {
    const { token } = req.params;

    db.get(
        `SELECT id, imei_confirmed, purchase_location, purchase_date, status, 
                created_at, reported_at, report_id 
         FROM device_registrations 
         WHERE registration_token = ?`,
        [token],
        (err, registration) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Erreur de base de données'
                });
            }

            if (!registration) {
                return res.status(404).json({
                    success: false,
                    message: 'Enregistrement non trouvé'
                });
            }

            res.json({
                success: true,
                data: {
                    id: registration.id,
                    imei: registration.imei_confirmed,
                    purchaseLocation: registration.purchase_location,
                    purchaseDate: registration.purchase_date,
                    status: registration.status,
                    registeredAt: registration.created_at,
                    reportedAt: registration.reported_at,
                    reportId: registration.report_id
                }
            });
        }
    );
};

// 🔹 5. Download Certificate PDF
exports.downloadCertificate = (req, res) => {
    const { id } = req.params;
    const path = require('path');

    db.get(
        'SELECT certificate_path FROM device_registrations WHERE id = ?',
        [id],
        (err, registration) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Erreur de base de données'
                });
            }

            if (!registration || !registration.certificate_path) {
                return res.status(404).json({
                    success: false,
                    message: 'Certificat non trouvé'
                });
            }

            const fullPath = path.join(__dirname, '..', '..', registration.certificate_path);
            res.download(fullPath, `certificat-enregistrement-${id}.pdf`, (downloadErr) => {
                if (downloadErr) {
                    console.error('Download error:', downloadErr);
                    res.status(500).json({
                        success: false,
                        message: 'Erreur lors du téléchargement'
                    });
                }
            });
        }
    );
};
