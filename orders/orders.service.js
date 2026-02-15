const { insertItem } = require('../utils/getItem');
const { getRazorpay } = require('../config/razorpay');

/**
 * Insert order data into the `users` Supabase table.
 *
 * @param {object} orderData — the order data to insert
 * @returns {Promise<object>} the inserted row
 */
async function insertOrder(orderData) {
    try {

        const { payment_id, order_total } = orderData;

        if (payment_id) {
            const razorpay = getRazorpay();
            if (razorpay) {
                try {
                    const payment = await razorpay.payments.fetch(payment_id);


                    if (payment.status !== 'captured' && payment.status !== 'authorized') {
                        throw new Error(`Payment verification failed: Status is ${payment.status}`);
                    }


                    const expectedAmountPaise = Math.round(parseFloat(order_total) * 100);
                    if (payment.amount !== expectedAmountPaise) {

                    }


                } catch (razorpayError) {
                    throw new Error('Payment verification failed with payment gateway');
                }
            } else {
                // Razorpay instance not available
            }
        } else {


            throw new Error('Payment ID is missing');
        }

        const result = await insertItem('users', orderData);
        return result;
    } catch (error) {
        throw error;
    }
}

module.exports = { insertOrder };
