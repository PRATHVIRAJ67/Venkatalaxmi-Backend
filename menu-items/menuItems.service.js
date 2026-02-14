const { getItem } = require('../utils/getItem');

/**
 * Fetch menu items from the `menu_items` Supabase table (with optional pagination).
 *
 * @param {object} [options]
 * @param {number} [options.page]  — page number (1-based)
 * @param {number} [options.limit] — items per page
 * @returns {Promise<object|Array>} paginated result or plain array
 */
async function getAllMenuItems({ page, limit, category } = {}) {
    try {
        const filters = {};
        if (category) {
            filters.category = category;
        }
        const result = await getItem('menu_items', { page, limit, filters });
        return result;
    } catch (error) {
        console.error('menuItems.service - getAllMenuItems error:', error.message);
        throw error;
    }
}
module.exports = { getAllMenuItems };
