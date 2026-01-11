const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');

router.post('/init', paymentController.initPayment);
router.get('/verify/:reference', paymentController.verifyPayment);
router.post('/webhook', paymentController.handleWebhook);

module.exports = router;
