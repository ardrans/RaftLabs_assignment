/**
 * Zod Request Validation Middleware Factory
 *
 * Usage:
 *   router.post('/orders', validate(orderSchema), ordersController.create)
 *
 * On failure, passes a ZodError to the next error handler.
 */

const validate = schema => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (err) {
    next(err); // Caught by errorHandler.js (ZodError branch)
  }
};

module.exports = validate;
