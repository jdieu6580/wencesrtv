import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import authService from '../services/authService';

export default function Login() {
    const [credentials, setCredentials] = useState({ email: '', password: '' });
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const data = await authService.login(credentials);
            login(data);
            toast.success("Bienvenue !");
            if (data.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (error) {
            toast.error("Identifiants incorrects.");
        }
    };

    return (
        <div className="section gray">
            <div className="container" style={{ maxWidth: '450px' }}>
                <div className="card" style={{ padding: '40px', boxShadow: 'var(--shadow)' }}>
                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                        <h2 style={{ color: 'var(--secondary)', fontSize: '2rem' }}>Connexion Pro</h2>
                        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Accédez à votre espace sécurisé</p>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <label>Email</label>
                        <input type="email" value={credentials.email} onChange={e => setCredentials({ ...credentials, email: e.target.value })} required />

                        <label>Mot de passe</label>
                        <input type="password" value={credentials.password} onChange={e => setCredentials({ ...credentials, password: e.target.value })} required />

                        <div style={{ textAlign: 'right', marginBottom: '20px' }}>
                            <Link to="/forgot-password" style={{ fontSize: '0.9rem', color: 'var(--primary)' }}>Mot de passe oublié ?</Link>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                            Se connecter
                        </button>
                    </form>
                    <p style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.9rem' }}>
                        Pas de compte technicien ? <Link to="/register" style={{ color: 'var(--primary)' }}>S'inscrire</Link>
                    </p>
                </div>
            </div>
        </div >
    );
}
