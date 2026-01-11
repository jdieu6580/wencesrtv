const db = require('../database');
const fedapayService = require('../services/fedapay.service');
const { generateRegistrationCertificate } = require('../utils/pdfGenerator');
const path = require('path');

// Helper: Handle Post-Payment Actions
async function handlePostPaymentActions(payment) {
    if (!payment) return;

    if (payment.service_type === 'registration') {
        const registration = await new Promise((resolve) => {
            db.get('SELECT * FROM device_registrations WHERE payment_id = ?', [payment.id], (err, row) => resolve(row));
        });

        if (registration) {
            // Generate Certificate
            const certificateFileName = `certificate-${registration.id}-${Date.now()}.pdf`;
            const certificatePath = path.join('uploads', 'certificates', certificateFileName);
            const fullPath = path.join(__dirname, '..', '..', certificatePath);

            try {
                await generateRegistrationCertificate({
                    id: registration.id,
                    imei_1: registration.imei_1,
                    imei_confirmed: registration.imei_confirmed,
                    imei_2: registration.imei_2,
                    full_name: "Certifié par WencesRetrouve" // Or fetch actual name if we have it hashed
                }, fullPath);

            } catch (e) {
                // Certificate generation failed - log to error service in production
            }

            // Update registration status
            db.run('UPDATE device_registrations SET status = "registered", payment_status = "paid", certificate_path = ? WHERE id = ?',
                [certificatePath, registration.id]);
        }
    } else if (payment.service_type === 'report') {
        // Update report status
        db.run('UPDATE reports SET status = "pending", payment_status = "paid" WHERE payment_id = ?', [payment.id]);

        // Blacklist IMEI
        const report = await new Promise((resolve) => {
            db.get('SELECT * FROM reports WHERE payment_id = ?', [payment.id], (err, row) => resolve(row));
        });

        if (report) {
            const imeiSql = `INSERT INTO imei (imei_confirmed, imei_2, status) 
                             VALUES (?, ?, 'stolen') 
                             ON CONFLICT(imei_confirmed) DO UPDATE SET status='stolen', imei_2=excluded.imei_2`;
            db.run(imeiSql, [report.imei_confirmed, report.imei_2 || null]);
        }
    }
}

// 1. Initiate Payment
exports.initPayment = async (req, res) => {
    const { amount, payerName, payerPhone, serviceType, serviceId } = req.body;

    if (amount === undefined || !serviceType) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Create an internal reference
    let reference = `PAY-${serviceType.toUpperCase().substring(0, 3)}-${Date.now()}`;

    // For verification, encode IMEI in reference to retrieve it easily later (since we don't have a specific table for verification attempts yet)
    if (serviceType === 'verification' && serviceId) {
        reference = `PAY-VERIF-${serviceId}-${Date.now()}`;
    }

    const sql = `INSERT INTO payments (reference, amount, status, service_type, payer_name, payer_phone) VALUES (?, ?, 'pending', ?, ?, ?)`;

    db.run(sql, [reference, amount, serviceType, payerName, payerPhone], function (err) {
        if (err) {
            console.error('Init Payment DB Error:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        const paymentId = this.lastID;

        // Link to service record
        if (serviceType === 'registration' && serviceId) {
            db.run('UPDATE device_registrations SET payment_id = ?, payment_status = "pending" WHERE id = ?', [paymentId, serviceId]);
        } else if (serviceType === 'report' && serviceId) {
            db.run('UPDATE reports SET payment_id = ?, payment_status = "pending" WHERE id = ?', [paymentId, serviceId]);
        }

        res.json({
            success: true,
            paymentId,
            reference,
            amount
        });
    });
};

// 2. Verify Payment
exports.verifyPayment = async (req, res) => {
    const { reference, transaction_id } = req.body; // reference is our internal ref, transaction_id is FedaPay's

    if (!reference || !transaction_id) {
        return res.status(400).json({ success: false, message: 'Missing reference or transaction_id' });
    }

    try {
        let status = 'pending';

        // Check for Free Bypass Mode
        if (transaction_id === 'bypass_free_mode') {
            const setting = await new Promise(resolve => {
                db.get("SELECT value FROM system_settings WHERE key = 'payment_enabled'", (err, row) => resolve(row));
            });

            if (setting && setting.value === '0') {
                status = 'approved';
            } else {
                return res.status(403).json({ success: false, message: 'Payment is active, cannot bypass.' });
            }
        } else {
            // 1. Verify with FedaPay Service
            status = await fedapayService.checkStatus(transaction_id);
        }

        if (status === 'approved') {
            // 2. Update DB
            db.run(`UPDATE payments SET status = 'successful', external_reference = ?, updated_at = CURRENT_TIMESTAMP WHERE reference = ?`,
                [transaction_id, reference],
                function (err) {
                    if (err) {
                        return res.status(500).json({ success: false, message: 'DB Update Error' });
                    }

                    if (this.changes === 0) {
                        // Sometimes reference might be passed differently, but usually it matches
                        console.warn('Payment verified but reference not found locally:', reference);
                        // We might want to try finding by ID if reference is ambiguous
                    }

                    // 3. Trigger Post-Actions
                    db.get('SELECT * FROM payments WHERE reference = ?', [reference], async (err, payment) => {
                        if (payment) {
                            await handlePostPaymentActions(payment);

                            // 4. Return Data (especially for verification service)
                            if (payment.service_type === 'verification') {
                                // Extract IMEI from reference: PAY-VERIF-IMEI-TIMESTAMP
                                const parts = payment.reference.split('-');
                                const imeiIndex = parts.indexOf('VERIF') + 1;
                                const imei = (imeiIndex > 0 && parts[imeiIndex]) ? parts[imeiIndex] : null;

                                if (imei) {
                                    // Perform the actual check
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
                                        let finalStatus = row ? row.imei_status : 'clean'; // Default clean if not found in blacklist
                                        // If report says found/resolved, it's clean
                                        if (row && row.report_status === 'resolved') finalStatus = 'clean';

                                        // If explicitly stolen in blacklist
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
                                        return res.json({ success: true, message: 'Payment verified', ...result });
                                    });
                                    return;
                                }
                            }
                        }
                        res.json({ success: true, message: 'Payment verified', status: 'approved' });
                    });
                }
            );
        } else {
            res.json({ success: false, message: `Payment is ${status}`, status });
        }
    } catch (error) {
        res.status(500).json({ success: false, message: 'Verification failed' });
    }
};

// 3. Webhook (Optional)
exports.handleWebhook = async (req, res) => {
    // Implement if needed for robustness
    res.sendStatus(200);
};
