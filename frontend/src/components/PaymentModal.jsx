import React, { useState, useEffect } from 'react';
import { FaCheckCircle, FaSpinner, FaCreditCard, FaShieldAlt, FaLock } from 'react-icons/fa';
import paymentService from '../services/paymentService';
import { toast } from 'react-toastify';
import { FedaCheckoutButton } from 'fedapay-reactjs';

const PaymentModal = ({ isOpen, onClose, checkData, onPaymentSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [loadingConfig, setLoadingConfig] = useState(true);
    const [config, setConfig] = useState({ publicKey: '', paymentEnabled: false });
    const [error, setError] = useState('');
    const [customer, setCustomer] = useState({ lastname: '', firstname: '', email: '', phone: '' });

    useEffect(() => {
        if (isOpen) {
            loadConfig();
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    const loadConfig = async () => {
        try {
            setLoadingConfig(true);
            const res = await paymentService.getPublicConfig();
            if (res.success) {
                setConfig(res.config);
            } else {
                setError('Configuration indisponible.');
            }
        } catch (e) {
            console.error('Config Load Error:', e);
            setError('Erreur de connexion au service de paiement.');
        } finally {
            setLoadingConfig(false);
        }
    };

    const handleBypass = async () => {
        setLoading(true);
        setError('');
        try {
            const serviceId = checkData.referenceId || checkData.serviceId || checkData.registrationId || checkData.reportId || checkData.imei;
            if (!serviceId) throw new Error("Identifiant de service manquant.");

            const initRes = await paymentService.initPayment({
                serviceType: checkData.serviceType || 'verification',
                serviceId: serviceId,
                amount: 0,
                payerName: 'System Bypass',
                payerPhone: '00000000'
            });

            if (!initRes.success) throw new Error(initRes.message);
            const { reference } = initRes.data || initRes;
            await verifyTransaction(reference, 'bypass_free_mode');
        } catch (err) {
            console.error('Bypass Error:', err);
            setError(err.message || "Erreur lors de la validation gratuite.");
            setLoading(false);
        }
    };

    const verifyTransaction = async (reference, transactionId) => {
        try {
            const verifyRes = await paymentService.verifyPayment({ reference, transaction_id: transactionId });
            if (verifyRes.success && verifyRes.status === 'approved') {
                onPaymentSuccess(verifyRes.data || verifyRes);
                onClose();
                toast.success("Paiement validé avec succès !");
            } else {
                setError("Le paiement n'a pas pu être confirmé.");
            }
        } catch (e) {
            setError("Erreur lors de la vérification.");
        } finally {
            setLoading(false);
        }
    };

    // Prepare Checkout Options for the SDK Button
    const checkoutOptions = {
        public_key: config.publicKey,
        transaction: {
            amount: checkData.amount,
            description: `Service: ${checkData.serviceName || 'Vérification IMEI'}`,
            currency: { iso: 'XOF' }
        },
        customer: {
            email: customer.email,
            lastname: customer.lastname,
            firstname: customer.firstname,
            phone_number: {
                number: customer.phone,
                country: 'BJ'
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.8)',
            backdropFilter: 'blur(8px)',
            zIndex: 9999,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
            <div className="bg-white" style={{
                width: '90%', maxWidth: '420px',
                borderRadius: '24px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                overflow: 'hidden',
                animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
            }}>
                {/* Header */}
                <div style={{
                    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                    padding: '25px 20px',
                    textAlign: 'center',
                    color: 'white',
                    position: 'relative'
                }}>
                    <button onClick={onClose} style={{
                        position: 'absolute', top: '15px', right: '15px',
                        background: 'rgba(255,255,255,0.2)', border: 'none',
                        color: 'white', borderRadius: '50%', width: '30px', height: '30px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', fontSize: '14px'
                    }}>✕</button>

                    <div style={{
                        width: '50px', height: '50px', margin: '0 auto 10px',
                        background: 'rgba(255,255,255,0.15)', borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <FaShieldAlt size={24} />
                    </div>
                    <h4 style={{ margin: 0, fontWeight: '700', fontSize: '1.25rem' }}>Paiement Sécurisé</h4>
                </div>

                {/* Body */}
                <div style={{ padding: '25px' }}>
                    {loadingConfig ? (
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                            <FaSpinner className="spin" size={30} color="#2563eb" />
                            <p style={{ marginTop: '10px', color: '#64748b' }}>Connexion sécurisée...</p>
                        </div>
                    ) : error ? (
                        <div style={{
                            background: '#fef2f2', border: '1px solid #fee2e2',
                            color: '#991b1b', padding: '15px', borderRadius: '12px',
                            fontSize: '0.9rem', textAlign: 'center'
                        }}>
                            {error}
                            <button onClick={() => { setError(''); loadConfig(); }} style={{
                                background: 'none', border: 'none', color: '#ef4444',
                                textDecoration: 'underline', cursor: 'pointer', fontWeight: 'bold', display: 'block', margin: '10px auto 0'
                            }}>Réessayer</button>
                        </div>
                    ) : !config.paymentEnabled ? (
                        <div style={{ textAlign: 'center', padding: '20px' }}>
                            <div style={{ color: '#fb923c', marginBottom: '15px', padding: '10px', background: '#fff7ed', borderRadius: '12px', display: 'inline-block' }}>
                                <FaLock size={20} style={{ marginBottom: '5px', display: 'block', margin: '0 auto' }} />
                                <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Mode Gratuit Activé</span>
                            </div>
                            <p style={{ marginBottom: '25px', color: '#64748b', fontSize: '0.95rem', lineHeight: '1.5' }}>
                                Le système de paiement est temporairement désactivé. Cette action est <strong>gratuite</strong>.
                            </p>
                            <button
                                onClick={handleBypass}
                                disabled={loading}
                                style={{
                                    width: '100%', padding: '16px',
                                    background: 'linear-gradient(to right, #22c55e, #16a34a)',
                                    color: 'white', border: 'none', borderRadius: '16px',
                                    fontSize: '1rem', fontWeight: 'bold',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                                }}
                            >
                                {loading ? <FaSpinner className="spin" /> : <FaCheckCircle />}
                                Valider maintenant (Gratuit)
                            </button>
                        </div>
                    ) : (
                        <div>
                            <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                                <span style={{ fontSize: '2rem', fontWeight: '800', color: '#0f172a' }}>{checkData.amount} <small style={{ fontSize: '1rem' }}>FCFA</small></span>
                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{checkData.serviceName || 'Vérification IMEI'}</div>
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                                    <input
                                        type="text"
                                        placeholder="Nom"
                                        style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.9rem' }}
                                        value={customer.lastname}
                                        onChange={e => setCustomer({ ...customer, lastname: e.target.value })}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Prénoms"
                                        style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.9rem' }}
                                        value={customer.firstname}
                                        onChange={e => setCustomer({ ...customer, firstname: e.target.value })}
                                    />
                                </div>
                                <input
                                    type="email"
                                    placeholder="Email"
                                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.9rem', marginBottom: '10px' }}
                                    value={customer.email}
                                    onChange={e => setCustomer({ ...customer, email: e.target.value })}
                                />
                                <input
                                    type="tel"
                                    placeholder="Téléphone"
                                    style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '0.9rem' }}
                                    value={customer.phone}
                                    onChange={e => setCustomer({ ...customer, phone: e.target.value })}
                                />
                            </div>

                            {/* FedaPay React SDK Button */}
                            <FedaCheckoutButton
                                options={checkoutOptions}
                                onComplete={async (resp) => {
                                    const transactionId = resp.reason === 'dialog_dismissed' ? null : (resp.transaction?.id || resp.id);
                                    if (transactionId) {
                                        // We need the reference from our backend first. 
                                        // This means we need to trigger a pre-init call.
                                        setLoading(true);
                                        try {
                                            const serviceId = checkData.referenceId || checkData.serviceId || checkData.registrationId || checkData.reportId || checkData.imei;
                                            const initRes = await paymentService.initPayment({
                                                serviceType: checkData.serviceType || 'verification',
                                                serviceId: serviceId,
                                                amount: checkData.amount,
                                                payerName: `${customer.lastname} ${customer.firstname}`,
                                                payerPhone: customer.phone
                                            });
                                            if (initRes.success) {
                                                await verifyTransaction(initRes.data.reference, transactionId);
                                            }
                                        } catch (e) {
                                            console.error(e);
                                            setError("Erreur post-paiement.");
                                        } finally {
                                            setLoading(false);
                                        }
                                    }
                                }}
                                className="fedapay-custom-btn"
                                style={{
                                    width: '100%', padding: '16px',
                                    background: '#2563eb', color: 'white',
                                    border: 'none', borderRadius: '16px',
                                    fontSize: '1.1rem', fontWeight: '600',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}
                            >
                                <FaCreditCard style={{ marginRight: '10px' }} />
                                Payer avec FedaPay
                            </FedaCheckoutButton>

                            <div style={{ marginTop: '15px', textAlign: 'center', color: '#94a3b8', fontSize: '0.75rem' }}>
                                <FaCheckCircle style={{ color: '#22c55e', marginRight: '5px' }} />
                                Sécurisé par FedaPay
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .spin { animation: spin 1s linear infinite; }
                @keyframes spin { 100% { transform: rotate(360deg); } }
                .fedapay-custom-btn:hover { background: #1d4ed8 !important; }
            `}</style>
        </div>
    );
};

export default PaymentModal;
