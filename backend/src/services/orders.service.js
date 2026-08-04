const prisma = require('../config/db');

/**
 * Create a new order using a Prisma transaction.
 *
 * Steps:
 *  1. Validate all menuItemIds exist (fail fast)
 *  2. Calculate unit prices & subtotals from DB data
 *  3. Atomically create Order + all OrderItems in one transaction
 *
 * @param {object} data - Validated order payload
 * @param {string} data.customerName
 * @param {string} data.address
 * @param {string} data.phone
 * @param {Array}  data.items - [{ menuItemId, quantity }]
 * @returns {object} The created order with nested items
 */
const createOrder = async ({ customerName, address, phone, items }) => {
  // Step 1: Fetch all referenced menu items in one query
  const menuItemIds = items.map(i => i.menuItemId);
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: menuItemIds }, isAvailable: true },
  });

  // Step 2: Validate all items exist and are available
  if (menuItems.length !== menuItemIds.length) {
    const foundIds = menuItems.map(m => m.id);
    const missingIds = menuItemIds.filter(id => !foundIds.includes(id));
    const error = new Error(
      `Menu item(s) not found or unavailable: ${missingIds.join(', ')}`
    );
    error.statusCode = 404;
    throw error;
  }

  // Step 3: Build enriched order items with pricing
  const menuItemMap = Object.fromEntries(menuItems.map(m => [m.id, m]));
  let totalAmount = 0;

  const orderItemsData = items.map(({ menuItemId, quantity }) => {
    const menuItem = menuItemMap[menuItemId];
    const unitPrice = menuItem.price;
    const subtotal = parseFloat((unitPrice * quantity).toFixed(2));
    totalAmount += subtotal;
    return { menuItemId, quantity, unitPrice, subtotal };
  });

  totalAmount = parseFloat(totalAmount.toFixed(2));

  // Step 4: Atomic transaction — create Order + OrderItems together
  const order = await prisma.$transaction(async tx => {
    const createdOrder = await tx.order.create({
      data: {
        customerName,
        address,
        phone,
        totalAmount,
        status: 'ORDER_RECEIVED',
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: {
          include: {
            menuItem: {
              select: { id: true, name: true, imageUrl: true, category: true },
            },
          },
        },
      },
    });

    return createdOrder;
  });

  return order;
};

/**
 * Get a single order by ID with all nested items.
 * Returns null if not found.
 */
const getOrderById = async id => {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          menuItem: {
            select: { id: true, name: true, imageUrl: true, category: true },
          },
        },
      },
    },
  });
};

/**
 * Update the status of an order.
 * Returns the updated order.
 * Throws 404 if order not found.
 */
const updateOrderStatus = async (id, status) => {
  // Prisma throws P2025 if record not found with update
  return prisma.order.update({
    where: { id },
    data: { status },
    include: {
      items: {
        include: {
          menuItem: {
            select: { id: true, name: true, imageUrl: true },
          },
        },
      },
    },
  });
};

module.exports = { createOrder, getOrderById, updateOrderStatus };
