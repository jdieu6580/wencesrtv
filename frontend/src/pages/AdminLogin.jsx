import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import { toast } from 'react-toastify';
import { FaLock, FaUserShield } from 'react-icons/fa';

export default function AdminLogin() {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Specific requirement: check credentials exactly
        if (credentials.email !== 'gninafonw@gmail.com' || credentials.password !== 'Wenceslas@1#') {
            return toast.error("Identifiants administrateur invalides ! Accès refusé.");
        }

        try {
            const data = await authService.login(credentials);
            if (data.user.role !== 'admin') {
                return toast.error("Accès réfusé : Vous n'êtes pas administrateur.");
            }
            login(data);
            toast.success("Accès Administrateur Autorisé. Bienvenue Wenceslas.");
            navigate('/admin'); // Redirect to the dashboard
        } catch (error) {
            toast.error("Erreur de connexion.");
        }
    };

    return (
        <div className="section" style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
        }}>
            <div className="card" style={{ maxWidth: '400px', width: '90%', padding: '40px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{
                        width: '70px',
                        height: '70px',
                        backgroundColor: '#eff6ff',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 15px',
                        color: '#1e3a8a',
                        fontSize: '2rem'
                    }}>
                        <FaUserShield />
                    </div>
                    <h2 style={{ color: '#1e3a8a' }}>Espace Administrateur</h2>
                    <p style={{ color: '#64748b' }}>Entrez les clés d'accès système</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ color: '#1e3a8a', fontWeight: 'bold' }}>Email Admin</label>
                        <input
                            type="email"
                            value={credentials.email}
                            onChange={e => setCredentials({ ...credentials, email: e.target.value })}
                            required
                            placeholder="gninafonw@gmail.com"
                        />
                    </div>

                    <div style={{ marginBottom: '30px' }}>
                        <label style={{ color: '#1e3a8a', fontWeight: 'bold' }}>Mot de passe</label>
                        <input
                            type="password"
                            value={credentials.password}
                            onChange={e => setCredentials({ ...credentials, password: e.target.value })}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px', fontSize: '1.1rem' }}>
                        <FaLock /> Déverrouiller le Système
                    </button>
                </form>
            </div>
        </div>
    );
}
