const paymentService = require('./payment.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/create-order
 */
async function createOrder(req, res) {
    try {


        const {
            amount,
            currency = 'INR',
            items,
            deliveryOption,
            deliveryFee,
            discount,
            promoCode,
        } = req.body;

        // --- Validation ---
        if (!amount || !items || !Array.isArray(items) || items.length === 0) {
            return sendError(res, 'Invalid order data', 400, 'Amount and items are required');
        }

        // --- Amount verification ---
        const calculatedAmount = paymentService.calculateOrderAmount(
            items,
            deliveryOption,
            deliveryFee,
            discount
        );
        const calculatedAmountInPaise = Math.round(calculatedAmount * 100);



        const TOLERANCE = 100; // 1 rupee tolerance
        if (Math.abs(amount - calculatedAmountInPaise) > TOLERANCE) {
            return sendError(res, 'Amount verification failed', 400);
        }

        // --- Create order ---
        const order = await paymentService.createRazorpayOrder(amount, currency, {
            deliveryOption,
            promoCode,
            itemCount: items.length,
            discount,
        });

        return sendSuccess(res, {
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
            receipt: order.receipt,
        });
    } catch (error) {
        return sendError(res, 'Failed to create order', 500);
    }
}

/**
 * POST /api/verify-payment
 */
async function verifyPayment(req, res) {
    try {


        const { orderId, paymentId, signature } = req.body;

        // --- Validation ---
        if (!orderId || !paymentId || !signature) {
            return sendError(
                res,
                'Missing payment verification details',
                400,
                'orderId, paymentId, and signature are required'
            );
        }

        // --- Verify signature ---
        const isValid = paymentService.verifyPaymentSignature(orderId, paymentId, signature);

        if (!isValid) {
            return res.status(400).json({ error: 'Invalid payment signature', verified: false });
        }



        return sendSuccess(res, {
            verified: true,
            orderId,
            paymentId,
            message: 'Payment verified successfully',
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        return res.status(500).json({
            error: 'Failed to verify payment',
            verified: false
        });
    }
}

/**
 * GET /api/payment/:paymentId
 */
async function getPaymentDetails(req, res) {
    try {
        const { paymentId } = req.params;
        const payment = await paymentService.fetchPaymentDetails(paymentId);
        return sendSuccess(res, { payment });
    } catch (error) {
        return sendError(res, 'Failed to fetch payment details', 500);
    }
}

module.exports = { createOrder, verifyPayment, getPaymentDetails };
