const menuService = require('../services/menu.service');

/**
 * GET /api/v1/menu
 * Returns all available menu items.
 */
const getAllMenuItems = async (req, res, next) => {
  try {
    const items = await menuService.getAllMenuItems();
    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/menu/:id
 * Returns a single menu item by ID.
 */
const getMenuItemById = async (req, res, next) => {
  try {
    const item = await menuService.getMenuItemById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: `Menu item with ID '${req.params.id}' not found`,
      });
    }

    res.json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllMenuItems, getMenuItemById };
