import api from '../utils/api';

const authService = {
    login: async (credentials) => {
        return api.post('/auth/login', credentials);
    },
    register: async (userData) => {
        return api.post('/auth/register', userData);
    },
    forgotPassword: async (email) => {
        return api.post('/auth/forgot-password', { email });
    },
    resetPassword: async (token, newPassword) => {
        return api.post('/auth/reset-password', { token, newPassword });
    },
    updateProfile: async (data) => {
        return api.put('/auth/profile', data);
    },
    changePassword: async (data) => {
        return api.put('/auth/change-password', data);
    }
};

export default authService;
