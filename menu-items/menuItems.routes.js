const express = require('express');
const menuItemsHandler = require('./menuItems.handler');

const router = express.Router();

// GET /api/menu-items
router.get('/menu-items', menuItemsHandler.getAllMenuItems);

module.exports = router;
