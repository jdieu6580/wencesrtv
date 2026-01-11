import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaShieldAlt, FaMobileAlt, FaCheckCircle, FaCopy } from 'react-icons/fa';
import registrationService from '../services/registrationService';
import PaymentModal from '../components/PaymentModal';
import '../styles/Registration.css';

export default function RegisterDevice() {
    const [formData, setFormData] = useState({
        imei_confirmed: '',
        imei_1: '',
        imei_2: '',
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        purchasePrice: '',
        purchaseLocation: '',
        purchaseDate: '',
        storeNpi: '',
        registrationId: null
    });

    const [loading, setLoading] = useState(false);
    const [registrationComplete, setRegistrationComplete] = useState(false);
    const [registrationToken, setRegistrationToken] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [paymentData, setPaymentData] = useState(null);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate IMEI confirmation
        if (formData.imei_1 !== formData.imei_confirmed) {
            toast.error('L\'IMEI 1 et sa confirmation ne correspondent pas');
            return;
        }

        setLoading(true);

        try {
            const response = await registrationService.registerDevice(formData);

            if (response.success) {
                if (response.paymentRequired) {
                    setPaymentData(response.data);
                    setShowPaymentModal(true);
                } else {
                    setRegistrationToken(response.data.token);
                    setFormData(prev => ({ ...prev, registrationId: response.data.registrationId }));
                    setRegistrationComplete(true);
                    toast.success('Appareil enregistré avec succès !');
                }
            }
        } catch (error) {
            toast.error(error.message || 'Erreur lors de l\'enregistrement');
        } finally {
            setLoading(false);
        }
    };

    const handlePaymentSuccess = (data) => {
        setRegistrationToken(paymentData.token);
        setFormData(prev => ({ ...prev, registrationId: paymentData.registrationId }));
        setRegistrationComplete(true);
        setShowPaymentModal(false);
        toast.success('Paiement confirmé et appareil enregistré !');
    };

    const copyToken = () => {
        navigator.clipboard.writeText(registrationToken);
        toast.success('Token copié !');
    };

    if (registrationComplete) {
        return (
            <div className="registration-container">
                <div className="container" style={{ maxWidth: '700px', margin: '3rem auto' }}>
                    <div className="success-card">
                        <div className="success-icon">
                            <FaCheckCircle />
                        </div>
                        <h1>Enregistrement Réussi !</h1>
                        <p className="success-message">
                            Votre téléphone a été enregistré avec succès dans notre système.
                            Conservez précieusement le token ci-dessous.
                        </p>

                        <div className="token-display">
                            <label>Token d'Enregistrement</label>
                            <div className="token-box">
                                <code>{registrationToken}</code>
                                <button onClick={copyToken} className="btn-icon" title="Copier">
                                    <FaCopy />
                                </button>
                            </div>
                            <small>
                                Ce token vous permettra de retrouver votre enregistrement et de signaler
                                rapidement votre téléphone en cas de perte.
                            </small>
                        </div>

                        <div className="next-steps">
                            <h3>Prochaines étapes</h3>
                            <ul>
                                <li>Conservez ce token dans un endroit sûr</li>
                                <li>Prenez une capture d'écran de cette page</li>
                                <li>En cas de perte, utilisez la page "Retrouver mon enregistrement"</li>
                            </ul>
                        </div>

                        <div className="action-buttons">
                            {registrationToken && (
                                <a
                                    href={`http://localhost:5001/api/registration/certificate/${formData.registrationId || ''}`}
                                    download
                                    className="btn btn-success"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Télécharger Mon Certificat PDF
                                </a>
                            )}
                            <button
                                onClick={() => window.location.href = '/'}
                                className="btn btn-primary"
                            >
                                Retour à l'accueil
                            </button>
                            <button
                                onClick={() => window.location.href = '/retrieve-device'}
                                className="btn btn-outline"
                            >
                                Retrouver un enregistrement
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="registration-container">
            <div className="container" style={{ maxWidth: '800px', margin: '3rem auto' }}>
                <div className="registration-header">
                    <FaShieldAlt className="header-icon" />
                    <h1>Enregistrer Mon Téléphone</h1>
                    <p>
                        Enregistrez la preuve de propriété de votre téléphone sans créer de compte.
                        Cela facilitera un signalement rapide en cas de perte.
                    </p>
                    <div style={{ marginTop: '15px' }}>
                        <Link to="/retrieve-device" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <FaShieldAlt /> Déjà enregistré ? Retrouver mon enregistrement
                        </Link>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="registration-form">
                    <div className="form-section">
                        <h3><FaMobileAlt /> Informations IMEI</h3>

                        <div className="form-group">
                            <label>IMEI 1 *</label>
                            <input
                                type="text"
                                name="imei_1"
                                value={formData.imei_1}
                                onChange={handleChange}
                                placeholder="Entrez l'IMEI 1 (15 chiffres)"
                                maxLength="15"
                                required
                            />
                            <small>Composez *#06# sur votre téléphone pour obtenir l'IMEI</small>
                        </div>

                        <div className="form-group">
                            <label>Confirmation IMEI 1 *</label>
                            <input
                                type="text"
                                name="imei_confirmed"
                                value={formData.imei_confirmed}
                                onChange={handleChange}
                                placeholder="Confirmez l'IMEI 1 (15 chiffres)"
                                maxLength="15"
                                required
                            />
                            <small>Veuillez saisir à nouveau l'IMEI 1 pour confirmation</small>
                        </div>

                        <div className="form-group">
                            <label>IMEI 2 (Optionnel)</label>
                            <input
                                type="text"
                                name="imei_2"
                                value={formData.imei_2}
                                onChange={handleChange}
                                placeholder="IMEI 2 si votre téléphone en possède un"
                                maxLength="15"
                            />
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Informations Propriétaire</h3>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Prénom *</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleChange}
                                    placeholder="Votre prénom"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Nom *</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleChange}
                                    placeholder="Votre nom"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Numéro de Téléphone *</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Ex: +221 77 123 45 67"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Adresse Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="votre.email@exemple.com"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Informations d'Achat</h3>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Prix d'Achat (FCFA) *</label>
                                <input
                                    type="number"
                                    name="purchasePrice"
                                    value={formData.purchasePrice}
                                    onChange={handleChange}
                                    placeholder="Ex: 150000"
                                    min="0"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Date d'Achat *</label>
                                <input
                                    type="date"
                                    name="purchaseDate"
                                    value={formData.purchaseDate}
                                    onChange={handleChange}
                                    max={new Date().toISOString().split('T')[0]}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Lieu d'Achat (Boutique ou Ville) *</label>
                            <input
                                type="text"
                                name="purchaseLocation"
                                value={formData.purchaseLocation}
                                onChange={handleChange}
                                placeholder="Ex: Boutique XYZ, Dakar"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Numéro NPI de la Boutique (Optionnel)</label>
                            <input
                                type="text"
                                name="storeNpi"
                                value={formData.storeNpi}
                                onChange={handleChange}
                                placeholder="Si disponible"
                            />
                            <small>Le NPI facilite la récupération de votre enregistrement</small>
                        </div>
                    </div>

                    <div className="form-notice">
                        <p>
                            <strong>Note de confidentialité :</strong> Vos informations personnelles sont
                            protégées par chiffrement. Aucun compte n'est créé. Vous recevrez un token
                            unique pour retrouver cet enregistrement.
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-large"
                        disabled={loading}
                    >
                        {loading ? 'Enregistrement en cours...' : 'Enregistrer Mon Téléphone'}
                    </button>
                </form>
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
