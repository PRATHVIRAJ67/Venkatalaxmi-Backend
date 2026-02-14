const paymentService = require('./payment.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/create-order
 */
async function createOrder(req, res) {
    try {
        console.log('Create order request received:', {
            body: { ...req.body, amount: req.body.amount },
            timestamp: new Date().toISOString(),
        });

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

        console.log('Amount verification:', {
            provided: amount,
            calculated: calculatedAmount,
            calculatedInPaise: calculatedAmountInPaise,
        });

        const TOLERANCE = 100; // 1 rupee tolerance
        if (Math.abs(amount - calculatedAmountInPaise) > TOLERANCE) {
            return sendError(res, 'Amount verification failed', 400, JSON.stringify({
                provided: amount,
                calculated: calculatedAmountInPaise,
                difference: Math.abs(amount - calculatedAmountInPaise),
            }));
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
        console.error('Error creating order:', {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
        });
        return sendError(res, 'Failed to create order', 500, error.message);
    }
}

/**
 * POST /api/verify-payment
 */
async function verifyPayment(req, res) {
    try {
        console.log('Payment verification request received:', {
            timestamp: new Date().toISOString(),
            hasOrderId: !!req.body.orderId,
            hasPaymentId: !!req.body.paymentId,
            hasSignature: !!req.body.signature,
        });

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
            console.warn('Payment verification failed — signature mismatch:', {
                orderId,
                paymentId,
                timestamp: new Date().toISOString(),
            });
            return res.status(400).json({ error: 'Invalid payment signature', verified: false });
        }

        console.log('Payment verified successfully:', {
            orderId,
            paymentId,
            timestamp: new Date().toISOString(),
        });

        return sendSuccess(res, {
            verified: true,
            orderId,
            paymentId,
            message: 'Payment verified successfully',
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Error verifying payment:', {
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString(),
        });
        return res.status(500).json({
            error: 'Failed to verify payment',
            verified: false,
            details:
                process.env.NODE_ENV === 'development' ? error.message : 'Internal server error',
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
        console.error('Error fetching payment details:', error);
        return sendError(res, 'Failed to fetch payment details', 500, error.message);
    }
}

module.exports = { createOrder, verifyPayment, getPaymentDetails };
