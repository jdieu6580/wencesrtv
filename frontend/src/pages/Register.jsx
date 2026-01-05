import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import authService from '../services/authService';

export default function Register() {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        id_patente: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            return toast.error("Les mots de passe ne correspondent pas.");
        }

        if (formData.password.length < 6) {
            return toast.error("Le mot de passe doit contenir au moins 6 caractères.");
        }

        setLoading(true);
        try {
            await authService.register({
                email: formData.email,
                password: formData.password,
                fullName: formData.name,
                phone: formData.phone,
                patente: formData.id_patente
            });
            toast.success("Inscription réussie ! Vous pouvez vous connecter.");
            navigate('/login');
        } catch (error) {
            const msg = error.message || "Erreur lors de l'inscription.";
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="section gray">
            <div className="container" style={{ maxWidth: '600px' }}>
                <div className="card" style={{ padding: '40px', boxShadow: 'var(--shadow)' }}>
                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                        <h2 style={{ color: 'var(--secondary)', fontSize: '2rem' }}>Inscription Technicien</h2>
                        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Rejoignez notre plateforme de confiance</p>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '15px' }}>
                            <label>Nom complet (ou Nom de la Boutique)</label>
                            <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required placeholder="Ex: Jean Dupont ou Tech Mobile" />
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <label>Numéro de Patente / ID Fiscal</label>
                            <input type="text" value={formData.id_patente} onChange={e => setFormData({ ...formData, id_patente: e.target.value })} required placeholder="Numéro officiel" />
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <label>Email professionnel</label>
                            <input type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required placeholder="email@exemple.com" />
                        </div>

                        <div style={{ marginBottom: '15px' }}>
                            <label>Téléphone</label>
                            <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} required placeholder="Ex: +225..." />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                            <div>
                                <label>Mot de passe</label>
                                <input type="password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required minLength="6" />
                            </div>
                            <div>
                                <label>Confirmer</label>
                                <input type="password" value={formData.confirmPassword} onChange={e => setFormData({ ...formData, confirmPassword: e.target.value })} required />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', justifyContent: 'center' }}
                            disabled={loading}
                        >
                            {loading ? 'Création de compte...' : "S'inscrire"}
                        </button>
                    </form>
                    <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
                        Déjà un compte ? <Link to="/login" style={{ color: 'var(--primary)' }}>Se connecter</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
