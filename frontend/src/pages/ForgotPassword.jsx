import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaEnvelope } from 'react-icons/fa';
import { toast } from 'react-toastify';
import authService from '../services/authService';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await authService.forgotPassword(email);
            setSent(true);
            if (res.data.previewUrl) {
                setPreviewUrl(res.data.previewUrl);
                toast.info("Mode Test : Lien disponible ci-dessous");
            } else {
                toast.success("Email envoyé avec succès !");
            }
        } catch (err) {
            toast.error(err.message || "Erreur lors de la demande.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="section gray" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="container" style={{ maxWidth: '450px', width: '90%' }}>
                <div className="card" style={{ padding: '40px' }}>
                    <h2 style={{ textAlign: 'center', color: 'var(--primary)', marginBottom: '20px' }}>Mot de passe oublié</h2>

                    {!sent ? (
                        <form onSubmit={handleSubmit}>
                            <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '30px' }}>
                                Entrez votre email pour recevoir les instructions de réinitialisation.
                            </p>
                            <div className="form-group" style={{ marginBottom: '20px' }}>
                                <label><FaEnvelope /> Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="votre@email.com"
                                />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                                {loading ? "Envoi..." : "Envoyer le lien"}
                            </button>
                        </form>
                    ) : (
                        <div style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '3rem', color: 'var(--success)', marginBottom: '20px' }}>✉️</div>
                            <h3>Vérifiez vos emails</h3>
                            <p style={{ color: '#64748b', marginBottom: '30px' }}>
                                Un lien de réinitialisation a été envoyé à <strong>{email}</strong>.
                            </p>

                            {previewUrl && (
                                <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f0f9ff', borderRadius: '8px', border: '1px solid #bae6fd' }}>
                                    <p style={{ marginBottom: '10px', fontWeight: 'bold', color: '#0284c7' }}>Mode Test (Ethereal)</p>
                                    <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ fontSize: '0.9rem' }}>
                                        🔗 Voir l'email simulé
                                    </a>
                                </div>
                            )}

                            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
                                Cliquez sur le lien pour réinitialiser.
                            </p>
                        </div>
                    )}

                    <div style={{ marginTop: '20px', textAlign: 'center' }}>
                        <Link to="/login" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', color: 'var(--text-light)' }}>
                            <FaArrowLeft /> Retour à la connexion
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
