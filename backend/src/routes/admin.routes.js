const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const userController = require('../controllers/user.controller');
const reportController = require('../controllers/report.controller');
const { verifyAdmin } = require('../middlewares/auth.middleware');

// 🔹 Global Stats & Logs
router.get('/stats', verifyAdmin, adminController.getGlobalStats);
router.get('/logs', verifyAdmin, adminController.getLogs);

// 🔹 User Management (Technicians)
router.get('/users', verifyAdmin, userController.getAllUsers);
router.put('/users/:id', verifyAdmin, userController.updateUser);
router.delete('/users/:id', verifyAdmin, userController.deleteUser);

// 🔹 Report Management
router.put('/reports/:id', verifyAdmin, reportController.updateReport);
router.delete('/reports/:id', verifyAdmin, reportController.deleteReport);

// 🔹 Contact Management
router.get('/contacts', verifyAdmin, adminController.getContacts);
router.delete('/contacts/:id', verifyAdmin, adminController.deleteContact);

// 🔹 Blacklist (Direct IMEI)
router.get('/blacklist', verifyAdmin, adminController.getBlacklist);
router.delete('/blacklist/:id', verifyAdmin, adminController.deleteBlacklistEntry);

// 🔹 Device Registrations
router.get('/registrations', verifyAdmin, adminController.getAllRegistrations);
router.get('/registrations/:id', verifyAdmin, adminController.getRegistrationById);
router.put('/registrations/:id', verifyAdmin, adminController.updateRegistration);
router.delete('/registrations/:id', verifyAdmin, adminController.deleteRegistration);

// 🔹 Global History
router.get('/history', verifyAdmin, adminController.getCombinedHistory);

module.exports = router;
