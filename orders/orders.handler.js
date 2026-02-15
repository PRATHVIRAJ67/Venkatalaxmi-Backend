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

        const orderId = result && result.length > 0 ? result[0].order_id : null;
        return sendSuccess(res, {
            message: 'Order placed successfully',
            orderId
        }, 201);
    } catch (error) {
        return sendError(res, 'Failed to insert order', 500);
    }
}

module.exports = { insertOrder };
