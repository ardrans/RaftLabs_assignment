const prisma = require('../config/db');

/**
 * Get all available menu items.
 * Filters out items where isAvailable = false.
 */
const getAllMenuItems = async () => {
  return prisma.menuItem.findMany({
    where: { isAvailable: true },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  });
};

/**
 * Get a single menu item by ID.
 * Returns null if not found.
 */
const getMenuItemById = async id => {
  return prisma.menuItem.findUnique({
    where: { id },
  });
};

module.exports = { getAllMenuItems, getMenuItemById };
