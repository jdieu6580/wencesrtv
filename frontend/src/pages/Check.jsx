import React, { useState } from 'react';
import { FaSearch, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { UPLOAD_BASE_URL } from '../utils/api';
import imeiService from '../services/imeiService';
import PaymentModal from '../components/PaymentModal';

export default function Check() {
    const [imei, setImei] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentData, setPaymentData] = useState(null);

    const handleCheck = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setResult(null);

        try {
            const data = await imeiService.checkImei(imei);

            if (data.paymentRequired) {
                setPaymentData(data);
                setShowPaymentModal(true);
            } else {
                setResult(data);
            }
        } catch (err) {
            setError('Impossible de vérifier cet IMEI pour le moment.');
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentSuccess = (data) => {
        setResult(data);
        setShowPaymentModal(false);
    };

    return (
        <div className="section gray" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center' }}>
            <div className="container" style={{ maxWidth: '600px', width: '100%' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    <h2 style={{ color: 'var(--secondary)', fontSize: '2.2rem' }}>Vérification IMEI</h2>
                    <p style={{ color: 'var(--text-light)', marginTop: '10px' }}>Contrôlez le statut d'un appareil instantanément.</p>
                </div>

                <div className="card" style={{
                    padding: '50px',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
                    borderRadius: '24px',
                    border: '1px solid rgba(255,255,255,0.5)'
                }}>
                    <form onSubmit={handleCheck} style={{ position: 'relative', marginBottom: '15px' }}>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                value={imei}
                                onChange={(e) => setImei(e.target.value)}
                                placeholder="Entrez les 15 chiffres de l'IMEI"
                                maxLength="15"
                                required
                                style={{
                                    width: '100%',
                                    padding: '18px 25px',
                                    paddingRight: '70px',
                                    fontSize: '1.2rem',
                                    borderRadius: '16px',
                                    border: '2px solid #e2e8f0',
                                    backgroundColor: '#f8fafc',
                                    transition: 'all 0.3s ease',
                                    outline: 'none',
                                    boxShadow: 'inner 0 2px 4px rgba(0,0,0,0.05)'
                                }}
                                onFocus={(e) => {
                                    e.target.style.borderColor = '#3b82f6';
                                    e.target.style.backgroundColor = '#fff';
                                    e.target.style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.1)';
                                }}
                                onBlur={(e) => {
                                    e.target.style.borderColor = '#e2e8f0';
                                    e.target.style.backgroundColor = '#f8fafc';
                                    e.target.style.boxShadow = 'none';
                                }}
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                style={{
                                    position: 'absolute',
                                    right: '8px',
                                    top: '8px',
                                    bottom: '8px',
                                    padding: '0 20px',
                                    border: 'none',
                                    borderRadius: '12px',
                                    backgroundColor: 'var(--primary)',
                                    color: 'white',
                                    cursor: loading ? 'wait' : 'pointer',
                                    transition: 'transform 0.1s',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                                onMouseDown={(e) => !loading && (e.currentTarget.style.transform = 'scale(0.95)')}
                                onMouseUp={(e) => !loading && (e.currentTarget.style.transform = 'scale(1)')}
                            >
                                {loading ? <FaSearch className="spin" /> : <FaSearch size={20} />}
                            </button>
                        </div>
                    </form>
                    <div style={{ textAlign: 'center' }}>
                        <small style={{ color: '#64748b', fontSize: '0.9rem', backgroundColor: '#f1f5f9', padding: '5px 12px', borderRadius: '20px' }}>
                            ℹ️ Tapez <strong>*#06#</strong> sur votre téléphone pour obtenir l'IMEI
                        </small>
                    </div>

                    {error && (
                        <div style={{
                            marginTop: '25px', padding: '15px',
                            backgroundColor: '#fef2f2', color: '#991b1b',
                            borderRadius: '12px', textAlign: 'center', border: '1px solid #fee2e2'
                        }}>
                            {error}
                        </div>
                    )}

                    {result && (
                        <div style={{
                            marginTop: '35px',
                            textAlign: 'center',
                            padding: '30px',
                            borderRadius: '20px',
                            border: '0px solid',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            background: result.status === 'clean' || result.status === 'unknown'
                                ? 'linear-gradient(to bottom right, #f0fdf4, #dcfce7)'
                                : 'linear-gradient(to bottom right, #fef2f2, #fee2e2)'
                        }}>
                            {result.status === 'stolen' ? (
                                <>
                                    <div style={{
                                        width: '80px', height: '80px', margin: '0 auto 20px',
                                        background: '#fff', borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                    }}>
                                        <FaExclamationTriangle style={{ fontSize: '2.5rem', color: '#ef4444' }} />
                                    </div>
                                    <h3 style={{ color: '#991b1b', marginBottom: '10px', fontSize: '1.8rem', fontWeight: '800' }}>DÉCLARÉ VOLÉ</h3>
                                    <p style={{ color: '#7f1d1d', fontWeight: '500', marginBottom: '25px', fontSize: '1.1rem' }}>Attention : Cet appareil a été signalé.</p>

                                    {result.details && (
                                        <div style={{
                                            textAlign: 'left', backgroundColor: 'rgba(255,255,255,0.6)',
                                            padding: '25px', borderRadius: '16px',
                                            backdropFilter: 'blur(5px)', border: '1px solid rgba(255,255,255,0.8)'
                                        }}>
                                            <h4 style={{ color: '#991b1b', borderBottom: '2px solid rgba(153, 27, 27, 0.1)', paddingBottom: '10px', marginBottom: '15px' }}>Détails du Signalement</h4>
                                            <div style={{ display: 'grid', gap: '10px', fontSize: '0.95rem' }}>
                                                <p><strong>📱 Modèle:</strong> {result.details.model}</p>
                                                <p><strong>📅 Date:</strong> {result.details.event_date}</p>
                                                <p><strong>📍 Lieu:</strong> {result.details.location}</p>
                                                <div style={{ marginTop: '10px', background: '#fff', padding: '10px', borderRadius: '8px' }}>
                                                    <strong>📝 Description:</strong><br />
                                                    <span style={{ fontStyle: 'italic', color: '#4b5563' }}>"{result.details.description}"</span>
                                                </div>
                                            </div>

                                            {result.details.image && (
                                                <div style={{ marginTop: '20px' }}>
                                                    <img
                                                        src={`${UPLOAD_BASE_URL}${result.details.image}`}
                                                        alt="Preuve"
                                                        style={{ width: '100%', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <div style={{
                                        width: '80px', height: '80px', margin: '0 auto 20px',
                                        background: '#fff', borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                                    }}>
                                        <FaCheckCircle style={{ fontSize: '3rem', color: '#22c55e' }} />
                                    </div>
                                    <h3 style={{ color: '#166534', marginBottom: '10px', fontSize: '1.8rem', fontWeight: '800' }}>APPARTEMENT CLEAN</h3>
                                    <p style={{ color: '#15803d', fontWeight: '600', fontSize: '1.1rem' }}>Rien à signaler. Cet IMEI semble sûr.</p>
                                    <button className="btn btn-outline-success btn-sm mt-3" style={{ borderRadius: '20px' }} onClick={() => window.print()}>Télécharger Preuve</button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {showPaymentModal && (
                <PaymentModal
                    isOpen={showPaymentModal}
                    onClose={() => setShowPaymentModal(false)}
                    checkData={paymentData}
                    onPaymentSuccess={handlePaymentSuccess}
                />
            )}
        </div>
    );
}
