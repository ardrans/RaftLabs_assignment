const express = require('express');
const router = express.Router();
const ordersController = require('../controllers/orders.controller');
const validate = require('../middleware/validate');
const { createOrderSchema, updateStatusSchema } = require('../schemas/order.schema');

// POST /api/v1/orders
router.post('/', validate(createOrderSchema), ordersController.createOrder);

// GET /api/v1/orders/:id
router.get('/:id', ordersController.getOrderById);

// PATCH /api/v1/orders/:id/status
router.patch('/:id/status', validate(updateStatusSchema), ordersController.updateOrderStatus);

module.exports = router;
