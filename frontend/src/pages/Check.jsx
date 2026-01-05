import React, { useState } from 'react';
import { FaSearch, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { UPLOAD_BASE_URL } from '../utils/api';
import imeiService from '../services/imeiService';

export default function Check() {
    const [imei, setImei] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleCheck = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const data = await imeiService.checkImei(imei);
            setResult(data);
        } catch (err) {
            setError('Impossible de vérifier cet IMEI pour le moment.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="section gray" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
            <div className="container" style={{ maxWidth: '600px', width: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h2 style={{ color: 'var(--secondary)', fontSize: '2.2rem' }}>Vérification IMEI</h2>
                    <p style={{ color: 'var(--text-light)', marginTop: '10px' }}>Contrôlez le statut d'un appareil instantanément.</p>
                </div>

                <div className="card" style={{ padding: '40px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
                    <form onSubmit={handleCheck} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                        <input
                            type="text"
                            value={imei}
                            onChange={(e) => setImei(e.target.value)}
                            placeholder="Saisissez l'IMEI (15 chiffres)"
                            maxLength="15"
                            required
                            style={{ margin: 0, fontSize: '1.1rem' }}
                        />
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ height: '54px', padding: '0 25px' }}>
                            {loading ? <FaSearch className="spin" /> : <FaSearch />}
                        </button>
                    </form>
                    <small style={{ color: '#94a3b8' }}>Tapez *#06# sur votre téléphone pour obtenir l'IMEI</small>

                    {error && <div style={{ color: 'var(--error)', marginTop: '20px', padding: '15px', backgroundColor: '#fef2f2', borderRadius: '8px', textAlign: 'center' }}>{error}</div>}

                    {result && (
                        <div style={{
                            marginTop: '30px',
                            textAlign: 'center',
                            padding: '30px',
                            borderRadius: '12px',
                            border: '1px solid',
                            borderColor: result.status === 'clean' || result.status === 'unknown' ? 'var(--success)' : 'var(--error)',
                            background: result.status === 'clean' || result.status === 'unknown' ? '#f0fdf4' : '#fef2f2'
                        }}>
                            {result.status === 'stolen' ? (
                                <>
                                    <FaExclamationTriangle style={{ fontSize: '3.5rem', color: 'var(--error)', marginBottom: '15px' }} />
                                    <h3 style={{ color: 'var(--error)', marginBottom: '10px' }}>DÉCLARÉ VOLÉ / PERDU</h3>
                                    <p style={{ color: '#991b1b', fontWeight: '500', marginBottom: '20px' }}>Cet appareil figure dans notre base de données des objets volés.</p>

                                    {result.details && (
                                        <div style={{ textAlign: 'left', backgroundColor: 'rgba(239, 68, 68, 0.05)', padding: '20px', borderRadius: '10px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                                            <h4 style={{ color: 'var(--error)', borderBottom: '1px solid rgba(239, 68, 68, 0.2)', paddingBottom: '10px', marginBottom: '15px' }}>Détails du Signalement</h4>
                                            <p><strong>📱 Modèle:</strong> {result.details.model}</p>
                                            <p><strong>📅 Date du vol:</strong> {result.details.event_date}</p>
                                            <p><strong>📍 Lieu:</strong> {result.details.location}</p>
                                            <p style={{ marginTop: '10px' }}><strong>📝 Circonstances:</strong></p>
                                            <p style={{ fontStyle: 'italic', fontSize: '0.95rem' }}>"{result.details.description}"</p>

                                            {result.details.image && (
                                                <div style={{ marginTop: '15px' }}>
                                                    <img
                                                        src={`${UPLOAD_BASE_URL}${result.details.image}`}
                                                        alt="Appareil signalé"
                                                        style={{ width: '100%', borderRadius: '8px', border: '1px solid #ddd' }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <FaCheckCircle style={{ fontSize: '3.5rem', color: 'var(--success)', marginBottom: '15px' }} />
                                    <h3 style={{ color: 'var(--success)', marginBottom: '10px' }}>AUCUN SIGNALEMENT</h3>
                                    <p style={{ color: '#166534', fontWeight: '500' }}>Cet appareil est conforme. Aucun vol n'a été signalé pour cet IMEI à ce jour.</p>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
