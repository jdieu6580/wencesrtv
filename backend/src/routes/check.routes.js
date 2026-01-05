const express = require('express');
const router = express.Router();
const imeiController = require('../controllers/imei.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// Professional Verification & History
router.post('/verify', verifyToken, imeiController.verifyAndLog);
router.get('/history', verifyToken, imeiController.getHistory);
router.get('/stats', verifyToken, imeiController.getTechStats);

module.exports = router;
