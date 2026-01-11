import api from '../utils/api';

const paymentService = {
    /**
     * Initialize payment
     * @param {Object} data 
     * @param {string} data.serviceType - registration, report, verification
     * @param {string|number} data.referenceId - ID of the record
     * @param {string} data.phoneNumber - Payer phone
     * @param {number} data.amount - Amount
     * @returns {Promise}
     */
    initPayment: async (data) => {
        return await api.post('/payment/init', data);
    },

    verifyPayment: async (data) => {
        // data should be { reference, transaction_id }
        // We use POST now for verification
        return await api.post('/payment/verify', data);
    },

    getPublicConfig: async () => {
        return await api.get('/config/public');
    }
};

export default paymentService;
