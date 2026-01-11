import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaSearch, FaFileAlt } from 'react-icons/fa';
import imeiService from '../services/imeiService';

export default function Home() {
    const [stats, setStats] = useState({ total_imeis: 0, total_checks: 0, stolen: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await imeiService.getStats();
                setStats(data);
            } catch (err) {
                console.error("Failed to fetch home stats", err);
            }
        };
        fetchStats();
    }, []);

    return (
        <div className="home animate-fade">
            <section className="hero section gray">
                <div className="container" style={{ textAlign: 'center' }}>
                    <h1 className="hero-title">La protection intelligente de ton appareil téléphone</h1>
                    <p className="hero-subtitle">
                        WencesRTV est la plateforme centrale qui permet de contrôler l’IMEI d’un téléphone avant l’achat et d’identifier les appareils déclarés perdus ou non autorisés.
                        Notre objectif : protéger les acheteurs, sécuriser le marché et réduire les risques liés aux téléphones d’origine douteuse.
                    </p>
                    <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/check" className="btn btn-primary"><FaSearch /> Vérifier un IMEI</Link>
                        <Link to="/register-device" className="btn btn-primary" style={{ backgroundColor: 'var(--success)' }}><FaShieldAlt /> Enregistrer Mon Téléphone</Link>
                        <Link to="/report" className="btn btn-outline"><FaFileAlt />Signaler un appareil</Link>
                    </div>
                </div>
            </section>

            {/* Live Stats Bar */}
            <div className="container">
                <div className="stats-bar">
                    <div className="stat-item">
                        <div className="stat-value" style={{ color: 'var(--primary)' }}>{stats.total_imeis}</div>
                        <div className="stat-label">IMEI Sécurisés</div>
                    </div>
                    <div className="stat-item" style={{ borderLeft: '1px solid #eee', borderRight: '1px solid #eee' }}>
                        <div className="stat-value" style={{ color: 'var(--success)' }}>{stats.total_checks}</div>
                        <div className="stat-label">Vérifications</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-value" style={{ color: 'var(--error)' }}>{stats.stolen}</div>
                        <div className="stat-label">Signalisations</div>
                    </div>
                </div>
            </div>

            <section className="section">
                <div className="container">
                    <div className="grid-3">
                        <div className="card" style={{ textAlign: 'center' }}>
                            <FaShieldAlt style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '20px' }} />
                            <h3>Sécurisé</h3>
                            <p>Base de données centralisée et sécurisée pour la protection des citoyens.</p>
                        </div>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <FaSearch style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '20px' }} />
                            <h3>Indispensable</h3>
                            <p>Vérifiez toujours avant d'acheter un téléphone d'occasion.</p>
                        </div>
                        <div className="card" style={{ textAlign: 'center' }}>
                            <FaFileAlt style={{ fontSize: '3rem', color: 'var(--primary)', marginBottom: '20px' }} />
                            <h3>Réactif</h3>
                            <p>Signalement immédiat pour alerter les revendeurs et les autorités.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section gray">
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <h2 className="hero-title" style={{ fontSize: '2.4rem', color: 'var(--secondary)' }}>Nos Formules de Service</h2>
                        <p className="hero-subtitle" style={{ marginTop: '0' }}>Choisissez la protection adaptée à votre appareil.</p>
                    </div>

                    <div className="grid-3">
                        {/* Formula 1 */}
                        <div className="pricing-card">
                            <div className="pricing-header" style={{ backgroundColor: 'var(--secondary)' }}>
                                <h3 style={{ margin: 0 }}>BASIQUE</h3>
                            </div>
                            <div className="pricing-body">
                                <div className="price" style={{ color: 'var(--secondary)' }}>650 FCFA</div>
                                <ul style={{ textAlign: 'left', lineHeight: '2' }}>
                                    <li>📱 Téléphones à touches</li>
                                    <li>📱 Entrée de gamme</li>
                                    <li>📱 Prix &lt; 50k FCFA</li>
                                </ul>
                            </div>
                        </div>

                        {/* Formula 2 */}
                        <div className="pricing-card featured" style={{ transform: 'scale(1.05)', boxShadow: '0 20px 25px -5px rgba(59, 130, 246, 0.2)', border: '2px solid var(--primary)' }}>
                            <div className="pricing-header" style={{ backgroundColor: 'var(--primary)' }}>
                                <div style={{ fontSize: '0.7rem', fontWeight: '800', textTransform: 'uppercase', marginBottom: '5px' }}>Conseillé</div>
                                <h3 style={{ margin: 0 }}>STANDARD</h3>
                            </div>
                            <div className="pricing-body">
                                <div className="price" style={{ color: 'var(--secondary)' }}>1 150 FCFA</div>
                                <ul style={{ textAlign: 'left', lineHeight: '2' }}>
                                    <li>📱 Smartphones Android</li>
                                    <li>📱 Milieu de gamme</li>
                                    <li>✅ Support prioritaire</li>
                                </ul>
                            </div>
                        </div>

                        {/* Formula 3 */}
                        <div className="pricing-card">
                            <div className="pricing-header" style={{ backgroundColor: 'var(--secondary)' }}>
                                <h3 style={{ margin: 0 }}>PREMIUM</h3>
                            </div>
                            <div className="pricing-body">
                                <div className="price" style={{ color: 'var(--secondary)' }}>1 500 FCFA</div>
                                <ul style={{ textAlign: 'left', lineHeight: '2' }}>
                                    <li>📱 Smartphones haut de gamme</li>
                                    <li>📱 iPhones & Flagships</li>
                                    <li>✅ Assistance 24/7</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
