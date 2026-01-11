const express = require('express');
const router = express.Router();
const adminConfigController = require('../controllers/adminConfig.controller');
const { verifyToken, verifyAdmin } = require('../middlewares/auth.middleware');

// Public route for frontend initialization
router.get('/public', adminConfigController.getPublicConfig);

// Admin routes
router.get('/', verifyToken, verifyAdmin, adminConfigController.getConfigs);
router.post('/update', verifyToken, verifyAdmin, adminConfigController.updateConfigs);

module.exports = router;
