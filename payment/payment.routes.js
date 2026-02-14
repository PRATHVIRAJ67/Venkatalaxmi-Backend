const express = require('express');
const paymentHandler = require('./payment.handler');

const router = express.Router();

// POST /api/create-order
router.post('/create-order', paymentHandler.createOrder);

// POST /api/verify-payment
router.post('/verify-payment', paymentHandler.verifyPayment);

// GET  /api/payment/:paymentId
router.get('/payment/:paymentId', paymentHandler.getPaymentDetails);

module.exports = router;
