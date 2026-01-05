import api from '../utils/api';

const registrationService = {
    /**
     * Register a device without account
     */
    registerDevice: async (deviceData) => {
        return api.post('/registration/register', deviceData);
    },

    /**
     * Retrieve registration by owner information
     */
    retrieveRegistration: async (retrievalData) => {
        return api.post('/registration/retrieve', retrievalData);
    },

    /**
     * Report device as stolen using token
     */
    reportStolen: async (token, details) => {
        return api.post('/registration/report-stolen', {
            token,
            ...details
        });
    },

    /**
     * Verify registration by token
     */
    verifyRegistration: async (token) => {
        return api.get(`/registration/verify/${token}`);
    }
};

export default registrationService;
