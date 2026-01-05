import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaLock, FaCheckCircle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import authService from '../services/authService';

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [loading, setLoading] = useState(false);

    if (!token) {
        return (
            <div className="section gray" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                    <h2 style={{ color: 'var(--error)' }}>Lien Invalide</h2>
                    <p>Le lien de réinitialisation est manquant.</p>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirm) return toast.error("Les mots de passe ne correspondent pas");

        setLoading(true);
        try {
            await authService.resetPassword(token, password);
            toast.success("Mot de passe réinitialisé !");
            navigate('/login');
        } catch (err) {
            toast.error(err.message || "Lien expiré ou invalide");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="section gray" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="container" style={{ maxWidth: '450px', width: '90%' }}>
                <div className="card" style={{ padding: '40px' }}>
                    <h2 style={{ textAlign: 'center', color: 'var(--primary)', marginBottom: '20px' }}>Nouveau Mot de Passe</h2>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label><FaLock /> Nouveau mot de passe</label>
                            <input
                                type="password"
                                className="form-control"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label><FaLock /> Confirmer mot de passe</label>
                            <input
                                type="password"
                                className="form-control"
                                value={confirm}
                                onChange={(e) => setConfirm(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                            {loading ? "Modification..." : "Réinitialiser"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
