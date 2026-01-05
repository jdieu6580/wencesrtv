import api from '../utils/api';

const imeiService = {
    async checkImei(imei) {
        return api.get(`/imei/check/${imei}`);
    },
    async checkAndLog(imei) {
        return api.post('/check/verify', { imei });
    },
    async getHistory() {
        return api.get('/check/history');
    },
    async getTechStats() {
        return api.get('/check/stats');
    },
    async getStats() {
        return api.get('/imei/stats');
    }
};

export default imeiService;
