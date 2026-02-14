const ordersService = require('./orders.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/insert-order
 * Insert order data into the `users` table.
 */
async function insertOrder(req, res) {
    try {
        const orderData = req.body;

        if (!orderData || Object.keys(orderData).length === 0) {
            return sendError(res, 'Order data is required', 400);
        }

        const result = await ordersService.insertOrder(orderData);

        return sendSuccess(res, { order: result }, 201);
    } catch (error) {
        console.error('Error inserting order:', {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
        });
        return sendError(res, 'Failed to insert order', 500, error.message);
    }
}

module.exports = { insertOrder };
