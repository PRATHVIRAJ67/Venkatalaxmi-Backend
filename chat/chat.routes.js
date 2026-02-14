const express = require('express');
const chatHandler = require('./chat.handler');

const router = express.Router();

// POST /api/chat
router.post('/chat', chatHandler.chat);

module.exports = router;
