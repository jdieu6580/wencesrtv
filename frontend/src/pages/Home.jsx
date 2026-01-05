import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaSearch, FaFileAlt, FaMobileAlt, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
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
        <div className="home">
            <section className="hero section gray" style={{ paddingBottom: '20px' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <h1 style={{ fontSize: '3.5rem', marginBottom: '20px' }}>Protégez vos appareils contre le vol</h1>
                    <p style={{ fontSize: '1.2rem', color: 'var(--text-light)', maxWidth: '700px', margin: '0 auto 40px' }}>
                        WencesRetrouve est la plateforme centrale pour vérifier l'IMEI d'un téléphone avant achat et signaler un appareil volé ou perdu.
                    </p>
                    <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/check" className="btn btn-primary"><FaSearch /> Vérifier un IMEI</Link>
                        <Link to="/register-device" className="btn btn-success"><FaShieldAlt /> Enregistrer Mon Téléphone</Link>
                        <Link to="/report" className="btn btn-outline"><FaFileAlt /> Déclarer un vol</Link>
                    </div>
                </div>
            </section>

            {/* Live Stats Bar */}
            <div className="container" style={{ marginTop: '-40px', position: 'relative', zIndex: 10 }}>
                <div className="card" style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '20px',
                    padding: '30px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                    borderRadius: '20px',
                    background: 'white'
                }}>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ color: 'var(--primary)', fontSize: '2rem', fontWeight: 'bold' }}>{stats.total_imeis}</div>
                        <div style={{ color: 'var(--text-light)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>IMEI Sécurisés</div>
                    </div>
                    <div style={{ textAlign: 'center', borderLeft: '1px solid #eee', borderRight: '1px solid #eee' }}>
                        <div style={{ color: 'var(--success)', fontSize: '2rem', fontWeight: 'bold' }}>{stats.total_checks}</div>
                        <div style={{ color: 'var(--text-light)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Vérifications</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ color: 'var(--error)', fontSize: '2rem', fontWeight: 'bold' }}>{stats.stolen}</div>
                        <div style={{ color: 'var(--text-light)', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Signalisations</div>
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
                        <h2 style={{ color: 'var(--secondary)', fontSize: '2.4rem' }}>Nos Formules de Service</h2>
                        <p style={{ color: 'var(--text-light)', marginTop: '10px' }}>Choisissez la protection adaptée à votre appareil.</p>
                    </div>

                    <div className="grid-3" style={{ alignItems: 'stretch' }}>

                        {/* Formula 1 */}
                        <div className="card" style={{
                            border: '1px solid var(--border)',
                            display: 'flex',
                            flexDirection: 'column',
                            borderRadius: '15px',
                            overflow: 'hidden',
                            padding: '0'
                        }}>
                            <div style={{ backgroundColor: 'var(--secondary)', color: 'white', padding: '20px', textAlign: 'center' }}>
                                <h3 style={{ margin: 0 }}>FORMULE 1 – BASIQUE</h3>
                            </div>
                            <div style={{ padding: '30px', textAlign: 'center', flex: 1 }}>
                                <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--secondary)', marginBottom: '20px' }}>650 FCFA</div>
                                <ul style={{ listStyle: 'none', padding: 0, textAlign: 'left', lineHeight: '2' }}>
                                    <li>📱 Téléphones chinois</li>
                                    <li>📱 Téléphones à touches</li>
                                    <li>📱 Prix : 5 000 - 49 900 FCFA</li>
                                </ul>
                            </div>
                        </div>

                        {/* Formula 2 */}
                        <div className="card" style={{
                            border: '2px solid var(--primary)',
                            display: 'flex',
                            flexDirection: 'column',
                            borderRadius: '15px',
                            overflow: 'hidden',
                            padding: '0',
                            transform: 'scale(1.05)',
                            boxShadow: '0 20px 25px -5px rgba(59, 130, 246, 0.2)',
                            zIndex: 1
                        }}>
                            <div style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '20px', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '5px', opacity: 0.9 }}>Conseillé</div>
                                <h3 style={{ margin: 0 }}>FORMULE 2 – STANDARD</h3>
                            </div>
                            <div style={{ padding: '30px', textAlign: 'center', flex: 1 }}>
                                <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--secondary)', marginBottom: '20px' }}>1 150 FCFA</div>
                                <ul style={{ listStyle: 'none', padding: 0, textAlign: 'left', lineHeight: '2' }}>
                                    <li>📱 Smartphones Android</li>
                                    <li>📱 Prix : 50 000 - 99 000 FCFA</li>
                                    <li>✅ Support prioritaire</li>
                                </ul>
                            </div>
                        </div>

                        {/* Formula 3 */}
                        <div className="card" style={{
                            border: '1px solid var(--border)',
                            display: 'flex',
                            flexDirection: 'column',
                            borderRadius: '15px',
                            overflow: 'hidden',
                            padding: '0'
                        }}>
                            <div style={{ backgroundColor: 'var(--secondary)', color: 'white', padding: '20px', textAlign: 'center' }}>
                                <h3 style={{ margin: 0 }}>FORMULE 3 – PREMIUM</h3>
                            </div>
                            <div style={{ padding: '30px', textAlign: 'center', flex: 1 }}>
                                <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--secondary)', marginBottom: '20px' }}>1 500 FCFA</div>
                                <ul style={{ listStyle: 'none', padding: 0, textAlign: 'left', lineHeight: '2' }}>
                                    <li>📱 Smartphones haut de gamme</li>
                                    <li>📱 Prix : 100 000 FCFA et plus</li>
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
