const ordersService = require('../services/orders.service');

/**
 * POST /api/v1/orders
 * Creates a new order. Body already validated by Zod middleware.
 * After creation, triggers real-time status simulation via Socket.IO.
 */
const createOrder = async (req, res, next) => {
  try {
    const order = await ordersService.createOrder(req.body);

    // Emit initial status to the order's Socket.IO room
    const io = req.app.get('io');
    if (io) {
      io.to(order.id).emit('order:status_updated', {
        orderId: order.id,
        status: order.status,
        updatedAt: order.updatedAt,
      });

      // Trigger auto status simulation
      simulateOrderProgress(io, order.id);
    }

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/orders/:id
 * Returns a single order with its items.
 */
const getOrderById = async (req, res, next) => {
  try {
    const order = await ordersService.getOrderById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order with ID '${req.params.id}' not found`,
      });
    }

    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/orders/:id/status
 * Manually updates order status. Body already validated by Zod middleware.
 * Also broadcasts the update via Socket.IO.
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await ordersService.updateOrderStatus(req.params.id, req.body.status);

    // Broadcast status update to the order room
    const io = req.app.get('io');
    if (io) {
      io.to(order.id).emit('order:status_updated', {
        orderId: order.id,
        status: order.status,
        updatedAt: order.updatedAt,
      });
    }

    res.json({
      success: true,
      message: 'Order status updated',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Simulates automatic order status progression using setTimeout chains.
 * Timings:
 *   t+30s  → PREPARING
 *   t+90s  → OUT_FOR_DELIVERY
 *   t+180s → DELIVERED
 *
 * This only runs after order creation (not on manual PATCH).
 */
const simulateOrderProgress = (io, orderId) => {
  const transitions = [
    { status: 'PREPARING', delay: 30_000 },
    { status: 'OUT_FOR_DELIVERY', delay: 90_000 },
    { status: 'DELIVERED', delay: 180_000 },
  ];

  transitions.forEach(({ status, delay }) => {
    setTimeout(async () => {
      try {
        const updated = await ordersService.updateOrderStatus(orderId, status);
        io.to(orderId).emit('order:status_updated', {
          orderId,
          status: updated.status,
          updatedAt: updated.updatedAt,
        });
        // eslint-disable-next-line no-console
        console.log(`[Socket] Order ${orderId} → ${status}`);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`[Socket] Failed to update order ${orderId} to ${status}:`, err.message);
      }
    }, delay);
  });
};

module.exports = { createOrder, getOrderById, updateOrderStatus };
