const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registration.controller');
const rateLimit = require('express-rate-limit');

// Rate limiting for registration endpoints
const registrationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 registrations per window
    message: { success: false, message: "Trop de tentatives d'enregistrement. Veuillez réessayer dans 15 minutes." }
});

const retrievalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20, // 20 retrievals per window
    message: { success: false, message: "Trop de tentatives de recherche. Veuillez réessayer dans 15 minutes." }
});

// Public routes (no authentication required)
router.post('/register', registrationLimiter, registrationController.registerDevice);
router.post('/retrieve', retrievalLimiter, registrationController.retrieveRegistration);
router.post('/report-stolen', registrationController.reportStolen);
router.get('/verify/:token', registrationController.verifyRegistration);
router.get('/certificate/:id', registrationController.downloadCertificate);

module.exports = router;
