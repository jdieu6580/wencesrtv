const axios = require('axios');

class FeexPayService {
    constructor() {
        this.shopId = process.env.FEEXPAY_SHOP_ID || 'dummy_shop_id';
        this.apiToken = process.env.FEEXPAY_API_TOKEN || 'dummy_api_token';
        this.baseUrl = 'https://api.feexpay.me/api'; // Check documentation for exact URL
    }

    /**
     * Initialize a payment request
     * @param {Object} data - Payment data
     * @param {number} data.amount - Amount to charge
     * @param {string} data.phoneNumber - Payer's phone number
     * @param {string} data.network - Network (MTN, MOOV, etc.) - Optional depending on API
     * @param {string} data.callbackUrl - URL for callback
     * @returns {Promise<Object>} Payment response
     */
    async initPay(data) {
        try {
            // Note: This is an example structure. Adjust based on actual FeexPay API docs.
            const payload = {
                shop: this.shopId,
                amount: data.amount,
                phone: data.phoneNumber,
                callback_url: data.callbackUrl,
                return_url: data.returnUrl, // Where user is redirected after payment
                // Add other required fields
            };

            // Using axios directly or a specific endpoint
            // Documentation says: POST request to specific endpoints for different providers
            // Or maybe a unified endpoint? 
            // Based on search result: "FeexPayButton Parameters... id, amount, token..."
            // If doing server-side init, we might need a specific endpoint.

            // If using the documented "Request Payout" or "Collect" API
            const endpoint = `${this.baseUrl}/transactions/requestpay`;

            const response = await axios.post(endpoint, payload, {
                headers: {
                    'Authorization': `Bearer ${this.apiToken}`,
                    'Content-Type': 'application/json'
                }
            });

            return response.data;
        } catch (error) {
            console.error('FeexPay Init Error:', error.response?.data || error.message);
            throw new Error(error.response?.data?.message || 'Payment initialization failed');
        }
    }

    /**
     * Verify a transaction status
     * @param {string} reference - Transaction reference
     * @returns {Promise<Object>} Transaction status
     */
    async checkStatus(reference) {
        try {
            const endpoint = `${this.baseUrl}/transactions/${reference}`;

            const response = await axios.get(endpoint, {
                headers: {
                    'Authorization': `Bearer ${this.apiToken}`
                }
            });

            return response.data;
        } catch (error) {
            console.error('FeexPay Check Status Error:', error.response?.data || error.message);
            throw new Error('Payment verification failed');
        }
    }
}

module.exports = new FeexPayService();
