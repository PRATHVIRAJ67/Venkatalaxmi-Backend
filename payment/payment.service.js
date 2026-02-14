const crypto = require('crypto');
const { getRazorpay } = require('../config/razorpay');

/**
 * Calculate the total order amount from line items.
 *
 * @param {Array}  items          — cart items [{ price, quantity }]
 * @param {string} deliveryOption — 'delivery' | 'pickup'
 * @param {number} deliveryFee
 * @param {number} discount       — percentage (e.g. 10 for 10 %)
 * @returns {number} total in rupees (not paise)
 */
function calculateOrderAmount(items, deliveryOption, deliveryFee, discount) {
    try {
        const subtotal = items.reduce((acc, item) => {
            const price = parseFloat(item.price) || 0;
            const quantity = parseInt(item.quantity) || 0;
            return acc + price * quantity;
        }, 0);

        const discountAmount = discount ? subtotal * (parseFloat(discount) / 100) : 0;
        const deliveryAmount =
            deliveryOption === 'delivery' ? parseFloat(deliveryFee) || 0 : 0;
        const total = subtotal - discountAmount + deliveryAmount;

        console.log('Amount calculation:', {
            subtotal,
            discountAmount,
            deliveryAmount,
            total,
        });

        return Math.max(total, 0);
    } catch (error) {
        console.error('Error calculating order amount:', error);
        return 0;
    }
}

/**
 * Create an order on Razorpay.
 *
 * @param {number} amount   — amount in paise
 * @param {string} currency — e.g. 'INR'
 * @param {object} metadata — { deliveryOption, promoCode, itemCount, discount }
 * @returns {Promise<object>} Razorpay order object
 */
async function createRazorpayOrder(amount, currency, metadata = {}) {
    const razorpay = getRazorpay();
    if (!razorpay) throw new Error('Razorpay is not configured');

    const orderOptions = {
        amount: Math.round(amount),
        currency,
        receipt: `order_rcpt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        notes: {
            deliveryOption: metadata.deliveryOption || 'pickup',
            promoCode: metadata.promoCode || 'none',
            itemCount: String(metadata.itemCount || 0),
            discount: String(metadata.discount || 0),
            createdAt: new Date().toISOString(),
        },
    };

    console.log('Creating Razorpay order with options:', orderOptions);
    const order = await razorpay.orders.create(orderOptions);

    console.log('Razorpay order created successfully:', {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
    });

    return order;
}

/**
 * Verify the payment signature returned by Razorpay checkout.
 *
 * @param {string} orderId
 * @param {string} paymentId
 * @param {string} signature
 * @returns {boolean}
 */
function verifyPaymentSignature(orderId, paymentId, signature) {
    if (!process.env.RAZORPAY_KEY_SECRET) {
        throw new Error('Razorpay key secret is not configured');
    }

    const text = `${orderId}|${paymentId}`;
    const generated = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(text)
        .digest('hex');

    console.log('Signature comparison:', {
        providedPreview: signature.substring(0, 10) + '...',
        generatedPreview: generated.substring(0, 10) + '...',
        match: generated === signature,
    });

    return generated === signature;
}

/**
 * Fetch payment details from Razorpay.
 *
 * @param {string} paymentId
 * @returns {Promise<object>}
 */
async function fetchPaymentDetails(paymentId) {
    const razorpay = getRazorpay();
    if (!razorpay) throw new Error('Razorpay is not configured');

    const payment = await razorpay.payments.fetch(paymentId);
    return {
        id: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        method: payment.method,
        created_at: payment.created_at,
    };
}

module.exports = {
    calculateOrderAmount,
    createRazorpayOrder,
    verifyPaymentSignature,
    fetchPaymentDetails,
};


