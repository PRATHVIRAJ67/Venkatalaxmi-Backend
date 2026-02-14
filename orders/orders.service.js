const { insertItem } = require('../utils/getItem');

/**
 * Insert order data into the `users` Supabase table.
 *
 * @param {object} orderData — the order data to insert
 * @returns {Promise<object>} the inserted row
 */
async function insertOrder(orderData) {
    try {
        const result = await insertItem('users', orderData);
        return result;
    } catch (error) {
        console.error('orders.service - insertOrder error:', error.message);
        throw error;
    }
}

module.exports = { insertOrder };
