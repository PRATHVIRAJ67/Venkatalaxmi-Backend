const cors = require('cors');

/**
 * Create and return the CORS middleware with allowed origins.
 */
function createCorsMiddleware() {
    return cors({
        origin: [
            process.env.FRONTEND_URL || 'http://localhost:3000',
            'http://192.168.0.104:3000',
            // Add your Vercel frontend URL here when deployed
            // 'https://your-frontend.vercel.app'
        ],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    });
}

module.exports = createCorsMiddleware;
