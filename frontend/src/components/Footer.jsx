import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaLinkedin, FaShieldAlt } from 'react-icons/fa';

export default function Footer() {
    return (
        <footer className="footer" style={{
            backgroundColor: '#1e3a8a',
            color: 'white',
            padding: '60px 0 20px',
            marginTop: 'auto'
        }}>
            <div className="container">
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '40px',
                    marginBottom: '40px'
                }}>
                    <div>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>
                            Wences<span style={{ color: '#3b82f6' }}>RTV</span>
                        </h3>
                        <p style={{ opacity: 0.8, lineHeight: '1.6' }}>
                            La plateforme de référence pour la sécurisation des appareils mobiles et la prévention des usages non autorisés, partout dans le monde.
                        </p>
                        <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
                            <FaFacebook style={{ fontSize: '1.5rem', cursor: 'pointer' }} />
                            <FaTwitter style={{ fontSize: '1.5rem', cursor: 'pointer' }} />
                            <FaLinkedin style={{ fontSize: '1.5rem', cursor: 'pointer' }} />
                        </div>
                    </div>

                    <div>
                        <h4 style={{ marginBottom: '20px' }}>Liens Rapides</h4>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '10px' }}><Link to="/check" style={{ color: 'white', textDecoration: 'none', opacity: 0.8 }}>Vérifier un IMEI</Link></li>
                            <li style={{ marginBottom: '10px' }}><Link to="/report" style={{ color: 'white', textDecoration: 'none', opacity: 0.8 }}>Signaler un appareil</Link></li>
                            <li style={{ marginBottom: '10px' }}><Link to="/found" style={{ color: 'white', textDecoration: 'none', opacity: 0.8 }}>Signalement trouvé</Link></li>
                            <li style={{ marginBottom: '10px' }}><Link to="/contact" style={{ color: 'white', textDecoration: 'none', opacity: 0.8 }}>Contactez-nous</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h4 style={{ marginBottom: '20px' }}>Légal</h4>
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            <li style={{ marginBottom: '10px' }}><Link to="/" style={{ color: 'white', textDecoration: 'none', opacity: 0.8 }}>Conditions d'utilisation</Link></li>
                            <li style={{ marginBottom: '10px' }}><Link to="/" style={{ color: 'white', textDecoration: 'none', opacity: 0.8 }}>Politique de confidentialité</Link></li>
                        </ul>
                        <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px', color: '#fbbf24' }}>
                            <FaShieldAlt /> <span>Certifié Sécurité RB (BJ) </span>
                        </div>
                    </div>
                </div>

                <div style={{
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    paddingTop: '20px',
                    textAlign: 'center',
                    fontSize: '0.9rem',
                    opacity: 0.6
                }}>
                    © {new Date().getFullYear()} WencesRTV. Tous droits réservés à WENCES WEB PLUS. Développé avec excellence pour la sécurité de tous.
                </div>
            </div>
        </footer>
    );
}
