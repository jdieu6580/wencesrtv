import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import reportService from '../services/reportService';
import PaymentModal from '../components/PaymentModal';

export default function Report() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        imei1: '',
        imei1Confirm: '',
        imei2: '',
        model: '',
        date: '',
        location: '',
        description: '',
        fullName: '',
        email: '',
        phone: '',
        address: '',
        image: null
    });
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentData, setPaymentData] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.imei1 !== formData.imei1Confirm) {
            return toast.error("La confirmation de l'IMEI 1 ne correspond pas.");
        }

        setLoading(true);

        try {
            const data = new FormData();
            data.append('imei_confirmed', formData.imei1);
            data.append('imei_2', formData.imei2);
            data.append('model', formData.model);
            data.append('event_date', formData.date);
            data.append('location', formData.location);
            data.append('description', formData.description);
            data.append('full_name', formData.fullName);
            data.append('email', formData.email);
            data.append('phone', formData.phone);
            data.append('address', formData.address);
            data.append('type', 'stolen');

            if (formData.image) {
                data.append('image', formData.image);
            }

            const response = await reportService.createReport(data);

            if (response.paymentRequired) {
                setPaymentData(response.data);
                setShowPaymentModal(true);
            } else {
                toast.success("Signalement enregistré avec succès !");
                navigate('/');
            }
        } catch (error) {
            toast.error(error.message || "Erreur lors de la création du signalement.");
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentSuccess = (data) => {
        setShowPaymentModal(false);
        toast.success("Signalement confirmé et activé !");
        navigate('/');
    };

    return (
        <div className="section gray">
            <div className="container" style={{ maxWidth: '800px' }}>
                <h2 style={{ marginBottom: '30px', textAlign: 'center' }}>Signaler un appareil</h2>
                <form onSubmit={handleSubmit} className="card">
                    <h4 style={{ marginBottom: '20px' }}>Informations de l'appareil</h4>

                    <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px' }}>
                        <div>
                            <label>IMEI 1 (Obligatoire - 15 chiffres)</label>
                            <input
                                type="text"
                                value={formData.imei1}
                                onChange={e => setFormData({ ...formData, imei1: e.target.value })}
                                required
                                maxLength="15"
                                pattern="\d{15}"
                                title="L'IMEI doit contenir exactement 15 chiffres"
                            />
                        </div>
                        <div>
                            <label>Confirmer IMEI 1</label>
                            <input
                                type="text"
                                value={formData.imei1Confirm}
                                onChange={e => setFormData({ ...formData, imei1Confirm: e.target.value })}
                                required
                                maxLength="15"
                                pattern="\d{15}"
                            />
                        </div>
                    </div>

                    <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px' }}>
                        <div>
                            <label>IMEI 2 (Optionnel)</label>
                            <input
                                type="text"
                                value={formData.imei2}
                                onChange={e => setFormData({ ...formData, imei2: e.target.value })}
                                maxLength="15"
                                pattern="\d{15}"
                            />
                        </div>
                        <div>
                            <label>Modèle du téléphone</label>
                            <input type="text" value={formData.model} onChange={e => setFormData({ ...formData, model: e.target.value })} required placeholder="Ex: iPhone 13 Pro" />
                        </div>
                    </div>

                    <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px' }}>
                        <div>
                            <label>Date du vol</label>
                            <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                        </div>
                        <div>
                            <label>Lieu du vol</label>
                            <input type="text" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required placeholder="Ville, Quartier..." />
                        </div>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label>Image du téléphone ou du carton (Optionnel)</label>
                        <input type="file" onChange={e => setFormData({ ...formData, image: e.target.files[0] })} accept="image/*" />
                        <small style={{ color: 'var(--text-light)', display: 'block', marginTop: '5px' }}>Formats acceptés: JPG, PNG, WebP. Taille max: 5Mo</small>
                    </div>

                    <label>Description des circonstances</label>
                    <textarea rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required></textarea>

                    <hr style={{ margin: '30px 0', border: 'none', borderBottom: '1px solid var(--border)' }} />
                    <h4 style={{ marginBottom: '20px' }}>Coordonnées du propriétaire</h4>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <label>Nom complet</label>
                            <input type="text" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} required />
                        </div>
                        <div>
                            <label>Téléphone de contact</label>
                            <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <label>Email</label>
                            <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                        </div>
                        <div>
                            <label>Adresse actuelle</label>
                            <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', marginTop: '20px' }}
                        disabled={loading}
                    >
                        {loading ? 'Envoi en cours...' : 'Envoyer le signalement'}
                    </button>
                </form>
            </div>
            {showPaymentModal && (
                <PaymentModal
                    isOpen={showPaymentModal}
                    onClose={() => setShowPaymentModal(false)}
                    checkData={paymentData}
                    onPaymentSuccess={handlePaymentSuccess}
                />
            )}
        </div>
    );
}
