const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menu.controller');

// GET /api/v1/menu
router.get('/', menuController.getAllMenuItems);

// GET /api/v1/menu/:id
router.get('/:id', menuController.getMenuItemById);

module.exports = router;
