const { supabase } = require('../config/supabase');

/**
 * Reusable function to fetch rows from a Supabase table (with optional pagination).
 *
 * @param {string} tableName — the Supabase table to query
 * @param {object} [options]
 * @param {string} [options.select='*']   — columns to select
 * @param {string} [options.orderBy]      — column to order by
 * @param {boolean} [options.ascending=true] — sort direction
 * @param {number} [options.page]         — page number (1-based)
 * @param {number} [options.limit]        — items per page
 * @returns {Promise<object|Array>} { data, totalCount, page, limit, totalPages } when paginated, or plain array
 * @throws {Error} if the query fails
 */
async function getItem(tableName, options = {}) {
    const { select = '*', orderBy, ascending = true, page, limit, filters } = options;
    //                                                                ↑ ADD THIS

    const isPaginated = page != null && limit != null;

    let query = supabase
        .from(tableName)
        .select(select, isPaginated ? { count: 'exact' } : {});

    // ← ADD THIS BLOCK: Apply any filters (e.g. { category: 'menu-starters' })
    if (filters && typeof filters === 'object') {
        for (const [column, value] of Object.entries(filters)) {
            if (value) {
                query = query.eq(column, value);
            }
        }
    }

    if (orderBy) {
        query = query.order(orderBy, { ascending });
    }

    if (isPaginated) {
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        query = query.range(from, to);
    }

    const { data, error, count } = await query;

    if (error) {
        console.error(`Error fetching from "${tableName}":`, error.message);
        throw new Error(error.message);
    }

    if (isPaginated) {
        return {
            data,
            totalCount: count,
            page,
            limit,
            totalPages: Math.ceil(count / limit),
        };
    }

    return data;
}

/**
 * Reusable function to insert a row into a Supabase table.
 *
 * @param {string} tableName — the Supabase table to insert into
 * @param {object} rowData   — the data object to insert
 * @returns {Promise<object>} the inserted row
 * @throws {Error} if the insert fails
 */
async function insertItem(tableName, rowData) {
    const { data, error } = await supabase
        .from(tableName)
        .insert(rowData)
        .select();

    if (error) {
        console.error(`Error inserting into "${tableName}":`, error.message);
        throw new Error(error.message);
    }

    return data;
}

module.exports = { getItem, insertItem };
