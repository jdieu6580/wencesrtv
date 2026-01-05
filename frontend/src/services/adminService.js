import api from '../utils/api';

const adminService = {
    getStats: async () => {
        return api.get('/admin/stats');
    },
    getUsers: async () => {
        return api.get('/admin/users');
    },
    updateUser: async (id, data) => {
        return api.put(`/admin/users/${id}`, data);
    },
    deleteUser: async (id) => {
        return api.delete(`/admin/users/${id}`);
    },
    updateReport: async (id, data) => {
        return api.put(`/admin/reports/${id}`, data);
    },
    deleteReport: async (id) => {
        return api.delete(`/admin/reports/${id}`);
    },
    getContacts: async () => {
        return api.get('/admin/contacts');
    },
    deleteContact: async (id) => {
        return api.delete(`/admin/contacts/${id}`);
    },
    getLogs: async () => {
        return api.get('/admin/logs');
    },
    getBlacklist: async () => {
        return api.get('/admin/blacklist');
    },
    deleteBlacklistEntry: async (id) => {
        return api.delete(`/admin/blacklist/${id}`);
    },
    getRegistrations: async () => {
        return api.get('/admin/registrations');
    },
    updateRegistration: async (id, data) => {
        return api.put(`/admin/registrations/${id}`, data);
    },
    deleteRegistration: async (id) => {
        return api.delete(`/admin/registrations/${id}`);
    },
    getHistory: async () => {
        return api.get('/admin/history');
    }
};

export default adminService;
