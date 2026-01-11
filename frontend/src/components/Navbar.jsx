import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUserCircle, FaSignOutAlt, FaShieldAlt, FaBars, FaTimes } from 'react-icons/fa';

export default function Navbar() {
    const { user, logout, isAuthenticated } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
        setIsMenuOpen(false);
    };

    const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

    return (
        <nav className="navbar">
            <div className="container nav-content">
                <Link to="/" className="logo" onClick={() => setIsMenuOpen(false)}>
                    Wences<span>RTV</span>
                </Link>

                <button
                    className="mobile-toggle"
                    onClick={toggleMenu}
                    aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                    aria-expanded={isMenuOpen}
                >
                    {isMenuOpen ? <FaTimes /> : <FaBars />}
                </button>

                {/* Overlay backdrop for mobile */}
                {isMenuOpen && (
                    <div
                        className="nav-overlay"
                        onClick={() => setIsMenuOpen(false)}
                        aria-hidden="true"
                    />
                )}

                <div className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
                    <Link to="/" onClick={() => setIsMenuOpen(false)}>Accueil</Link>
                    <Link to="/check" onClick={() => setIsMenuOpen(false)}>Vérifier</Link>
                    <Link to="/report" onClick={() => setIsMenuOpen(false)}>Signaler</Link>
                    <Link to="/found" onClick={() => setIsMenuOpen(false)}>Trouvé</Link>
                    <Link to="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link>

                    {isAuthenticated ? (
                        <div className="user-menu">
                            {user.role === 'admin' ? (
                                <Link to="/admin" className="admin-link" onClick={() => setIsMenuOpen(false)}>
                                    <FaShieldAlt /> Admin
                                </Link>
                            ) : (
                                <Link to="/dashboard" className="admin-link" onClick={() => setIsMenuOpen(false)}>
                                    <FaShieldAlt /> Dashboard
                                </Link>
                            )}
                            <span className="user-info" title={user.fullName || user.name}>
                                <FaUserCircle /> {user.fullName || user.name}
                            </span>
                            <button
                                onClick={handleLogout}
                                className="btn-logout"
                                aria-label="Se déconnecter"
                            >
                                <FaSignOutAlt />
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary" onClick={() => setIsMenuOpen(false)}>Connexion</Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
