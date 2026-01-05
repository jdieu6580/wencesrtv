const express = require('express');
const router = express.Router();
const imeiController = require('../controllers/imei.controller');

// Public Check
router.get('/check/:imei', imeiController.checkImei);

// Stats (General)
router.get('/stats', imeiController.getStats);

module.exports = router;
