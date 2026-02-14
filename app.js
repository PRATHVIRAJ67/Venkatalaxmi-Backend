const express = require('express');
const dotenv = require('dotenv');

// Load environment variables first
dotenv.config();

const createCorsMiddleware = require('./middleware/cors');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { initRazorpay } = require('./config/razorpay');
const paymentRoutes = require('./payment/payment.routes');
const chatRoutes = require('./chat/chat.routes');
const menuItemsRoutes = require('./menu-items');
const ordersRoutes = require('./orders');

// Initialize Express app
const app = express();

// --- Body parsing ---
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// --- CORS ---
app.use(createCorsMiddleware());

// --- Initialize services ---
initRazorpay();

// --- Health-check endpoints ---
app.get('/', (_req, res) => {
    res.json({
        message: 'Payment Server is running!',
        timestamp: new Date().toISOString(),
        env: process.env.NODE_ENV || 'development',
    });
});

app.get('/ping', (_req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// --- Feature routes ---
app.use('/api', paymentRoutes);
app.use('/api', chatRoutes);
app.use('/api', menuItemsRoutes);
app.use('/api', ordersRoutes);

// --- Error handling ---
app.use(errorHandler);
app.use('*', notFoundHandler);

module.exports = app;
