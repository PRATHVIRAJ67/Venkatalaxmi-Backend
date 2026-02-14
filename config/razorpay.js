const Razorpay = require('razorpay');

let razorpay = null;

/**
 * Initialize and return the Razorpay instance (singleton).
 * Logs a warning if credentials are missing.
 */
function initRazorpay() {
    if (razorpay) return razorpay;

    try {
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            console.warn('Razorpay credentials not found in environment variables');
            return null;
        }

        razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        console.log('Razorpay initialized successfully');
        return razorpay;
    } catch (error) {
        console.error('Failed to initialize Razorpay:', error.message);
        return null;
    }
}

/**
 * Get the current Razorpay instance (may be null if not configured).
 */
function getRazorpay() {
    return razorpay;
}

module.exports = { initRazorpay, getRazorpay };
