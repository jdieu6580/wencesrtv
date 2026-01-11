const { FedaPay, Transaction } = require('fedapay');
const db = require('../database');

class FedaPayService {
    constructor() {
        // We will initialize keys dynamically in the methods
    }

    async getSecretKey() {
        return new Promise((resolve, reject) => {
            db.get('SELECT value FROM system_settings WHERE key = ?', ['fedapay_secret_key'], (err, row) => {
                if (err) reject(err);
                resolve(row ? row.value : null);
            });
        });
    }

    async getPublicKey() {
        return new Promise((resolve, reject) => {
            db.get('SELECT value FROM system_settings WHERE key = ?', ['fedapay_public_key'], (err, row) => {
                if (err) reject(err);
                resolve(row ? row.value : null);
            });
        });
    }

    async initPay(amount, description, customerEmail, customerFirstname, customerLastname, phoneNumber) {
        try {
            const secretKey = await this.getSecretKey();
            if (!secretKey) throw new Error('FedaPay Secret Key not found in configuration');

            // Initialize FedaPay
            FedaPay.setApiKey(secretKey);
            // setStatus to 'live' or 'sandbox' based on key prefix?
            // FedaPay.setEnvironment(secretKey.startsWith('sk_live') ? 'live' : 'sandbox');
            // The SDK might handle this or defaults to sandbox. 'live' is default in some versions or needs explicit set.
            // Documentation says: FedaPay.setEnvironment('live');
            FedaPay.setEnvironment(secretKey.startsWith('sk_live') ? 'live' : 'sandbox');

            const transaction = await Transaction.create({
                description: description,
                amount: amount,
                currency: { iso: 'XOF' },
                callback_url: 'http://localhost:5001/api/payment/callback', // We might strictly not need this if we use frontend verification, but good for webhooks
                customer: {
                    firstname: customerFirstname,
                    lastname: customerLastname,
                    email: customerEmail,
                    phone_number: {
                        number: phoneNumber,
                        country: 'BJ' // Default to Benin, can be dynamic
                    }
                }
            });

            const token = await transaction.generateToken();
            return {
                url: token.url, // Redirect URL if we were doing redirect
                token: token.token,
                id: transaction.id
            };
        } catch (error) {
            console.error('FedaPay Init Error:', error);
            throw error;
        }
    }

    async checkStatus(paymentId) {
        try {
            const secretKey = await this.getSecretKey();
            if (!secretKey) throw new Error('FedaPay Secret Key not found');

            FedaPay.setApiKey(secretKey);
            FedaPay.setEnvironment(secretKey.startsWith('sk_live') ? 'live' : 'sandbox');

            const transaction = await Transaction.retrieve(paymentId);
            return transaction.status; // 'approved', 'canceled', 'declined', 'pending'
        } catch (error) {
            console.error('FedaPay Check Status Error:', error);
            throw error;
        }
    }
}

module.exports = new FedaPayService();
