/**
 * Generic success response helper.
 *
 * @param {import('express').Response} res
 * @param {object}  data        — payload to send
 * @param {number}  [statusCode=200]
 */
function sendSuccess(res, data, statusCode = 200) {
    return res.status(statusCode).json({ success: true, ...data });
}

/**
 * Generic error response helper.
 *
 * @param {import('express').Response} res
 * @param {string}  message     — user-facing error message
 * @param {number}  [statusCode=500]
 * @param {string}  [details]   — extra info (shown only in development)
 */
function sendError(res, message, statusCode = 500, details = null) {
    const body = { error: message };

    if (details && process.env.NODE_ENV === 'development') {
        body.details = details;
    }

    return res.status(statusCode).json(body);
}

module.exports = { sendSuccess, sendError };
