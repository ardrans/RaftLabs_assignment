/**
 * 404 Not Found Middleware
 * Handles all unmatched routes with a consistent JSON response.
 */

const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = notFound;
