const menuItemsService = require('./menuItems.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * GET /api/menu-items?page=1&limit=10
 * Returns menu items with pagination.
 * If page/limit are omitted, returns all items.
 */
async function getAllMenuItems(req, res) {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 15;
        const category = req.query.category || '';  // ← ADD THIS

        const result = await menuItemsService.getAllMenuItems({ page, limit, category });

        if (page && limit) {
            return sendSuccess(res, {
                menuItems: result.data,
                pagination: {
                    totalCount: result.totalCount,
                    page: result.page,
                    limit: result.limit,
                    totalPages: result.totalPages,
                },
            });
        }

        return sendSuccess(res, { menuItems: result });
    } catch (error) {
        console.error('Error fetching menu items:', {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
        });
        return sendError(res, 'Failed to fetch menu items', 500, error.message);
    }
}

module.exports = { getAllMenuItems };
