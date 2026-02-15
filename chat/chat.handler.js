const chatService = require('./chat.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/chat
 */
async function chat(req, res) {
    const { message } = req.body;

    if (!message) {
        return sendError(res, 'Message is required', 400);
    }

    try {
        const reply = await chatService.getChatReply(message);
        return sendSuccess(res, { reply });
    } catch (error) {
        console.error('Chat Bot Error:', error.response?.data || error.message);
        return sendError(res, 'Failed to fetch from Groq API', 500);
    }
}

module.exports = { chat };
