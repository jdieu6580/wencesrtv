import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { FaCog, FaCheckCircle, FaTimesCircle, FaSave, FaSpinner, FaEye, FaEyeSlash } from 'react-icons/fa';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AdminPaymentConfig = () => {
    // Component now embedded directly in Admin Dashboard
    const [config, setConfig] = useState({
        fedapay_public_key: '',
        fedapay_secret_key: '',
        payment_enabled: false,
        price_verification: '50',
        price_registration: '100',
        price_report: '100'
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showKey, setShowKey] = useState(false);

    useEffect(() => {
        fetchConfig();
    }, []);

    const fetchConfig = async () => {
        try {
            const data = await api.get('/config');
            if (data.success) {
                setConfig({
                    ...data.data,
                    payment_enabled: data.data.payment_enabled === '1'
                });
            }
        } catch (error) {
            console.error('Failed to load config', error);
            toast.error('Erreur lors du chargement de la configuration');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setConfig(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const response = await api.post('/config/update', config);
            if (response.success) {
                toast.success('Configuration mise à jour avec succès');
                // Refresh to ensure we have the latest server state (and masked token re-applied if we mask it)
                fetchConfig();
            }
        } catch (error) {
            console.error('Update failed', error);
            toast.error('Erreur lors de la sauvegarde');
        } finally {
            setSaving(false);
        }
    };



    if (loading) {
        return (
            <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
                <FaSpinner className="spin text-primary" size={50} />
            </div>
        );
    }

    return (
        <div className="payment-config-view h-100 p-4">
            <div className="container-fluid">
                <div className="row justify-content-center">
                    <div className="col-lg-9 col-xl-8">
                        <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
                            <div className="card-header bg-gradient-primary text-white p-4" style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)' }}>
                                <div className="d-flex align-items-center justify-content-between">
                                    <div>
                                        <h2 className="mb-1 d-flex align-items-center gap-3 fw-bold">
                                            <FaCog /> Configuration Système
                                        </h2>
                                        <p className="mb-0 opacity-75">Paramètres d'intégration FedaPay et Tarification</p>
                                    </div>
                                    <div className="bg-white bg-opacity-25 p-3 rounded-circle">
                                        <FaCheckCircle size={32} className="text-white" />
                                    </div>
                                </div>
                            </div>

                            <div className="card-body p-5 bg-white">
                                <form onSubmit={handleSubmit}>

                                    {/* STATUS TOGGLE CARD */}
                                    <div className={`p-4 rounded-4 mb-5 border transition-all ${config.payment_enabled ? 'bg-success-subtle border-success' : 'bg-danger-subtle border-danger'}`}>
                                        <div className="d-flex justify-content-between align-items-center">
                                            <div className="d-flex align-items-center gap-3">
                                                <div className={`rounded-circle p-3 ${config.payment_enabled ? 'bg-success text-white' : 'bg-danger text-white'}`}>
                                                    {config.payment_enabled ? <FaCheckCircle size={24} /> : <FaTimesCircle size={24} />}
                                                </div>
                                                <div>
                                                    <h5 className={`mb-1 fw-bold ${config.payment_enabled ? 'text-success-emphasis' : 'text-danger-emphasis'}`}>
                                                        {config.payment_enabled ? 'Paiements Activés' : 'Paiements Désactivés'}
                                                    </h5>
                                                    <p className="mb-0 small text-muted">
                                                        {config.payment_enabled
                                                            ? "Le système de paiement est actif. Les utilisateurs doivent payer pour les services."
                                                            : "Le système est en mode gratuit ou maintenance."}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="form-check form-switch">
                                                <input
                                                    className="form-check-input shadow-sm"
                                                    type="checkbox"
                                                    role="switch"
                                                    id="paymentToggle"
                                                    name="payment_enabled"
                                                    checked={config.payment_enabled}
                                                    onChange={handleChange}
                                                    style={{ width: '4em', height: '2em', cursor: 'pointer' }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <h5 className="mb-4 text-secondary text-uppercase fw-bold small border-bottom pb-2">Formules de Service (Prix en FCFA)</h5>

                                    <div className="row mb-5">
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label fw-bold text-dark small">Vérification IMEI</label>
                                            <input
                                                type="number"
                                                className="form-control bg-light"
                                                name="price_verification"
                                                value={config.price_verification}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label fw-bold text-dark small">Enregistrement</label>
                                            <input
                                                type="number"
                                                className="form-control bg-light"
                                                name="price_registration"
                                                value={config.price_registration}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-4 mb-3">
                                            <label className="form-label fw-bold text-dark small">Signalement Vol</label>
                                            <input
                                                type="number"
                                                className="form-control bg-light"
                                                name="price_report"
                                                value={config.price_report}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <h5 className="mb-4 text-secondary text-uppercase fw-bold small border-bottom pb-2">Clés API & Sécurité FedaPay</h5>

                                    <div className="alert alert-info d-flex align-items-start gap-3 rounded-3 shadow-sm border-0 mb-4">
                                        <FaCog className="mt-1 flex-shrink-0" />
                                        <small>
                                            Ces clés identifient votre compte FedaPay.
                                            Retrouvez-les dans votre <a href="https://live.fedapay.com/dashboard" target="_blank" rel="noopener noreferrer" className="fw-bold text-decoration-underline">Tableau de Bord FedaPay</a> (Paramètres &rarr; API).
                                        </small>
                                    </div>

                                    {/* PUBLIC KEY */}
                                    <div className="mb-4">
                                        <label className="form-label fw-bold text-dark">Clé Publique (Public Key)</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-lg bg-light border-light-subtle shadow-sm"
                                            name="fedapay_public_key"
                                            value={config.fedapay_public_key}
                                            onChange={handleChange}
                                            placeholder="Ex: pk_live_..."
                                            required
                                            style={{ fontFamily: 'monospace' }}
                                        />
                                    </div>

                                    {/* SECRET KEY */}
                                    <div className="mb-5">
                                        <label className="form-label fw-bold text-dark">Clé Secrète (Secret Key)</label>
                                        <div className="input-group shadow-sm rounded-3 overflow-hidden">
                                            <input
                                                type={showKey ? "text" : "password"}
                                                className="form-control form-control-lg bg-light border-light-subtle"
                                                name="fedapay_secret_key"
                                                value={config.fedapay_secret_key}
                                                onChange={handleChange}
                                                placeholder="Ex: sk_live_..."
                                                required
                                                style={{ fontFamily: 'monospace' }}
                                            />
                                            <button
                                                className="btn btn-light border-start"
                                                type="button"
                                                onClick={() => setShowKey(!showKey)}
                                            >
                                                {showKey ? <FaEyeSlash className="text-muted" /> : <FaEye className="text-muted" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="d-grid">
                                        <button
                                            type="submit"
                                            className="btn btn-primary btn-lg py-3 fw-bold shadow-lg transition-all rounded-pill"
                                            disabled={saving}
                                            style={{ fontSize: '1.1rem' }}
                                        >
                                            {saving ? (
                                                <><FaSpinner className="spin me-2" /> Application des changements...</>
                                            ) : (
                                                <><FaSave className="me-2" /> Enregistrer la Configuration</>
                                            )}
                                        </button>
                                    </div>

                                </form>
                            </div>
                            <div className="card-footer bg-light p-3 text-center text-muted small border-top-0">
                                Modifications sécurisées et auditées.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <style jsx>{`
                .transition-all { transition: all 0.3s ease; }
                .hover-scale:hover { transform: scale(1.02); }
                .bg-gradient-primary { background: linear-gradient(135deg, #0f172a 0%, #334155 100%); }
            `}</style>
        </div>
    );
};

export default AdminPaymentConfig;
