import api from '../utils/api';

const contactService = {
    sendContact: async (contactData) => {
        return api.post('/contact', contactData);
    }
};

export default contactService;
