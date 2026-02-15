/**
 * Global error-handling middleware.
 * Catches unhandled errors thrown in route handlers.
 */
function errorHandler(error, req, res, _next) {
    res.status(500).json({
        error: 'Internal server error',
        details: 'Something went wrong',
    });
}

/**
 * 404 handler for unmatched routes.
 */
function notFoundHandler(req, res) {
    res.status(404).json({
        error: 'Route not found',
        path: req.originalUrl,
        method: req.method,
        availableRoutes: [
            'GET /',
            'GET /ping',
            'POST /api/create-order',
            'POST /api/verify-payment',
            'GET /api/payment/:paymentId',
            'POST /api/chat',
        ],
    });
}

module.exports = { errorHandler, notFoundHandler };
