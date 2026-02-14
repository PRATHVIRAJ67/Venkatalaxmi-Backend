const express = require('express');
const ordersHandler = require('./orders.handler');

const router = express.Router();

// POST /api/insert-order
router.post('/insert-order', ordersHandler.insertOrder);

module.exports = router;
