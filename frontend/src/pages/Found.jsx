import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import reportService from '../services/reportService';

export default function Found() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        imei1: '',
        model: '',
        date: '',
        location: '',
        description: '',
        fullName: '',
        phone: '',
        image: null
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                imei_confirmed: formData.imei1,
                model: formData.model,
                event_date: formData.date,
                location: formData.location,
                description: `TROUVÉ: ${formData.description}`,
                full_name: formData.fullName,
                phone: formData.phone,
                type: 'found',
                image_path: formData.image ? formData.image.name : null
            };

            await reportService.createReport(payload);
            toast.success("Merci ! Nous avons enregistré que cet appareil a été trouvé.");
            navigate('/');
        } catch (error) {
            const msg = error.response?.data?.message || "Erreur lors de l'enregistrement.";
            toast.error(msg);
        }
    };

    return (
        <div className="section gray">
            <div className="container" style={{ maxWidth: '600px' }}>
                <h2 style={{ marginBottom: '30px', textAlign: 'center' }}>J'ai trouvé un appareil</h2>
                <form onSubmit={handleSubmit} className="card">
                    <label>IMEI de l'appareil trouvé</label>
                    <input type="text" value={formData.imei1} onChange={e => setFormData({ ...formData, imei1: e.target.value })} required maxLength="15" />

                    <label>Modèle de l'appareil (si connu)</label>
                    <input type="text" value={formData.model} onChange={e => setFormData({ ...formData, model: e.target.value })} required placeholder="Ex: Samsung Galaxy S21" />

                    <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '15px' }}>
                        <div>
                            <label>Date de la découverte</label>
                            <input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
                        </div>
                        <div>
                            <label>Lieu de la découverte</label>
                            <input type="text" value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} required placeholder="Ville, Quartier..." />
                        </div>
                    </div>

                    <div style={{ marginTop: '15px', marginBottom: '15px' }}>
                        <label>Image de l'appareil (Optionnel)</label>
                        <input type="file" onChange={e => setFormData({ ...formData, image: e.target.files[0] })} accept="image/*" />
                    </div>

                    <label>Circonstances / Précisions</label>
                    <textarea rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required placeholder="Décrivez où et comment vous l'avez trouvé..."></textarea>

                    <hr style={{ margin: '30px 0', border: 'none', borderBottom: '1px solid var(--border)' }} />

                    <label>Votre Nom</label>
                    <input type="text" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} required />

                    <label>Votre Téléphone</label>
                    <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required />

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '20px' }}>
                        Signaler comme trouvé
                    </button>
                </form>
            </div>
        </div>
    );
}
