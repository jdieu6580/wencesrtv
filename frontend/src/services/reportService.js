import api, { API_BASE_URL } from '../utils/api';

const reportService = {
    createReport: async (formData) => {
        // Use Fetch directly for FormData to handle multi-part/form-data correctly
        const token = localStorage.getItem('token');

        const response = await fetch(`${API_BASE_URL}/report`, {
            method: 'POST',
            headers: {
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            },
            body: formData
        });

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            // Handle express-validator errors array
            if (data.errors) {
                throw new Error(data.errors.map(err => err.msg).join(', '));
            }
            throw new Error(data.message || 'API Error');
        }
        return data;
    },
    getAllReports: async () => {
        return api.get('/report/all');
    },
    updateStatus: async (id, status) => {
        return api.put(`/report/${id}/status`, { status });
    },
    getRecentStolenReports: async () => {
        return api.get('/report/recent-stolen');
    }
};

export default reportService;
