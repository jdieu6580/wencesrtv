import React, { useState } from 'react';
import { toast } from 'react-toastify';
import contactService from '../services/contactService';
import { useAuth } from '../context/AuthContext';

export default function Contact() {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        name: user?.fullName || '',
        email: user?.email || '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await contactService.sendContact(formData);
            toast.success("Votre message a été envoyé avec succès ! Nous vous répondrons bientôt.");
            setFormData({ ...formData, subject: '', message: '' });
        } catch (error) {
            toast.error("Erreur lors de l'envoi du message.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="section gray" style={{ minHeight: '80vh' }}>
            <div className="container" style={{ maxWidth: '700px' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h2 style={{ color: '#1e3a8a', fontSize: '2.4rem' }}>Besoin d'aide ?</h2>
                    <p style={{ marginTop: '10px', color: '#64748b' }}>
                        Notre équipe est à votre disposition pour toute question ou assistance technique.
                    </p>
                </div>

                <div className="card" style={{ padding: '40px', borderRadius: '20px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
                    <form onSubmit={handleSubmit}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <label style={{ fontWeight: 'bold' }}>Votre Nom</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ fontWeight: 'bold' }}>Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                        </div>

                        <label style={{ fontWeight: 'bold' }}>Sujet de votre demande</label>
                        <input
                            type="text"
                            value={formData.subject}
                            onChange={e => setFormData({ ...formData, subject: e.target.value })}
                            required
                            placeholder="Ex: Demande de certification..."
                            style={{ marginBottom: '20px' }}
                        />

                        <label style={{ fontWeight: 'bold' }}>Votre Message</label>
                        <textarea
                            rows="5"
                            value={formData.message}
                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                            required
                            placeholder="Comment pouvons-nous vous aider ?"
                            style={{ marginBottom: '30px' }}
                        ></textarea>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '15px', justifyContent: 'center' }}
                            disabled={loading}
                        >
                            {loading ? "Envoi en cours..." : "Envoyer mon message"}
                        </button>
                    </form>
                </div>

                <div style={{ marginTop: '50px', textAlign: 'center', backgroundColor: 'white', padding: '30px', borderRadius: '15px' }}>
                    <h4 style={{ marginBottom: '15px', color: '#1e3a8a' }}>Informations de contact direct</h4>
                    <p style={{ color: '#64748b', fontSize: '1.1rem' }}>
                        📍 Kinshasa, RDC<br />
                        📧 support@wencesretrouve.com<br />
                        📞 +243 000 000 000
                    </p>
                </div>
            </div>
        </div>
    );
}
