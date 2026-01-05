import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUserCircle, FaSignOutAlt, FaShieldAlt } from 'react-icons/fa';

export default function Navbar() {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container nav-content">
                <Link to="/" className="logo">Wences<span>Retrouve</span></Link>
                <div className="nav-links">
                    <Link to="/">Accueil</Link>
                    <Link to="/check">Vérifier</Link>
                    <Link to="/report">Déclarer un vol</Link>
                    <Link to="/found">Appareil trouvé</Link>
                    <Link to="/contact">Contact</Link>

                    {isAuthenticated ? (
                        <div className="user-menu">
                            {user.role !== 'admin' && (
                                <Link to="/dashboard" className="admin-link"><FaShieldAlt /> Dashboard</Link>
                            )}
                            <span className="user-info"><FaUserCircle /> {user.fullName || user.name}</span>
                            <button onClick={handleLogout} className="btn-logout"><FaSignOutAlt /></button>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary">Connexion</Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
