const { z } = require('zod');

/**
 * Schema for POST /api/v1/orders
 * Validates customer details and at least one order item.
 */
const createOrderSchema = z.object({
  customerName: z
    .string({ required_error: 'Customer name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),

  address: z
    .string({ required_error: 'Delivery address is required' })
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(300, 'Address must not exceed 300 characters'),

  phone: z
    .string({ required_error: 'Phone number is required' })
    .trim()
    .regex(
      /^[+]?[\d\s\-().]{7,20}$/,
      'Phone number must be 7–20 digits and may include +, spaces, hyphens, or parentheses'
    ),

  items: z
    .array(
      z.object({
        menuItemId: z
          .string({ required_error: 'menuItemId is required' })
          .uuid('menuItemId must be a valid UUID'),

        quantity: z
          .number({ required_error: 'quantity is required' })
          .int('Quantity must be an integer')
          .min(1, 'Quantity must be at least 1')
          .max(50, 'Quantity cannot exceed 50'),
      })
    )
    .min(1, 'Order must contain at least one item'),
});

/**
 * Schema for PATCH /api/v1/orders/:id/status
 */
const updateStatusSchema = z.object({
  status: z.enum(
    ['ORDER_RECEIVED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'],
    {
      required_error: 'status is required',
      invalid_type_error:
        'status must be one of: ORDER_RECEIVED, PREPARING, OUT_FOR_DELIVERY, DELIVERED',
    }
  ),
});

module.exports = { createOrderSchema, updateStatusSchema };
