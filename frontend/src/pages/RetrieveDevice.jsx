import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { FaSearch, FaExclamationTriangle, FaCheckCircle, FaInfoCircle } from 'react-icons/fa';
import registrationService from '../services/registrationService';
import '../styles/Registration.css';

export default function RetrieveDevice() {
    const [searchData, setSearchData] = useState({
        firstName: '',
        lastName: '',
        purchasePrice: '',
        purchaseDate: '',
        storeNpi: ''
    });

    const [reportData, setReportData] = useState({
        description: '',
        location: ''
    });

    const [loading, setLoading] = useState(false);
    const [reportLoading, setReportLoading] = useState(false);
    const [registration, setRegistration] = useState(null);
    const [showReportModal, setShowReportModal] = useState(false);

    const handleSearchChange = (e) => {
        setSearchData({
            ...searchData,
            [e.target.name]: e.target.value
        });
    };

    const handleReportChange = (e) => {
        setReportData({
            ...reportData,
            [e.target.name]: e.target.value
        });
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setRegistration(null);

        try {
            const response = await registrationService.retrieveRegistration(searchData);

            if (response.success) {
                setRegistration(response.data);
                toast.success('Enregistrement retrouvé !');
            }
        } catch (error) {
            toast.error(error.message || 'Aucun enregistrement trouvé avec ces informations');
        } finally {
            setLoading(false);
        }
    };

    const handleReportStolen = async () => {
        if (!registration) return;

        setReportLoading(true);

        try {
            const response = await registrationService.reportStolen(
                registration.token,
                reportData
            );

            if (response.success) {
                toast.success('Appareil signalé comme volé avec succès !');
                setShowReportModal(false);
                // Refresh registration data
                setRegistration({
                    ...registration,
                    status: 'reported_stolen',
                    reportedAt: new Date().toISOString()
                });
            }
        } catch (error) {
            toast.error(error.message || 'Erreur lors du signalement');
        } finally {
            setReportLoading(false);
        }
    };

    return (
        <div className="registration-container">
            <div className="container" style={{ maxWidth: '800px', margin: '3rem auto' }}>
                <div className="registration-header">
                    <FaSearch className="header-icon" />
                    <h1>Retrouver Mon Enregistrement</h1>
                    <p>
                        Recherchez votre enregistrement en utilisant les informations fournies lors de l'enregistrement initial.
                    </p>
                </div>

                <form onSubmit={handleSearch} className="registration-form">
                    <div className="form-section">
                        <h3>Informations de Recherche</h3>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Prénom *</label>
                                <input
                                    type="text"
                                    name="firstName"
                                    value={searchData.firstName}
                                    onChange={handleSearchChange}
                                    placeholder="Votre prénom"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Nom *</label>
                                <input
                                    type="text"
                                    name="lastName"
                                    value={searchData.lastName}
                                    onChange={handleSearchChange}
                                    placeholder="Votre nom"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Prix d'Achat (FCFA) *</label>
                                <input
                                    type="number"
                                    name="purchasePrice"
                                    value={searchData.purchasePrice}
                                    onChange={handleSearchChange}
                                    placeholder="Prix exact"
                                    min="0"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Date d'Achat *</label>
                                <input
                                    type="date"
                                    name="purchaseDate"
                                    value={searchData.purchaseDate}
                                    onChange={handleSearchChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Numéro NPI de la Boutique (Optionnel)</label>
                            <input
                                type="text"
                                name="storeNpi"
                                value={searchData.storeNpi}
                                onChange={handleSearchChange}
                                placeholder="Si vous l'avez fourni lors de l'enregistrement"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-large"
                        disabled={loading}
                    >
                        {loading ? 'Recherche en cours...' : 'Rechercher Mon Enregistrement'}
                    </button>
                </form>

                {registration && (
                    <div className="registration-result">
                        <div className={`result-card ${registration.status === 'reported_stolen' ? 'reported' : 'active'}`}>
                            <div className="result-header">
                                <h2>
                                    {registration.status === 'reported_stolen' ? (
                                        <><FaExclamationTriangle /> Appareil Signalé Volé</>
                                    ) : (
                                        <><FaCheckCircle /> Enregistrement Actif</>
                                    )}
                                </h2>
                            </div>

                            <div className="result-details">
                                <div className="detail-row">
                                    <strong>IMEI:</strong>
                                    <span>{registration.imei}</span>
                                </div>
                                <div className="detail-row">
                                    <strong>Lieu d'achat:</strong>
                                    <span>{registration.purchaseLocation}</span>
                                </div>
                                <div className="detail-row">
                                    <strong>Date d'achat:</strong>
                                    <span>{new Date(registration.purchaseDate).toLocaleDateString()}</span>
                                </div>
                                <div className="detail-row">
                                    <strong>Date d'enregistrement:</strong>
                                    <span>{new Date(registration.registeredAt).toLocaleDateString()}</span>
                                </div>
                                <div className="detail-row">
                                    <strong>Statut:</strong>
                                    <span className={`status-badge ${registration.status}`}>
                                        {registration.status === 'registered' ? 'Enregistré' : 'Signalé Volé'}
                                    </span>
                                </div>
                                {registration.reportedAt && (
                                    <div className="detail-row">
                                        <strong>Signalé le:</strong>
                                        <span>{new Date(registration.reportedAt).toLocaleDateString()}</span>
                                    </div>
                                )}
                            </div>

                            {registration.status === 'registered' && (
                                <div className="result-actions">
                                    <button
                                        onClick={() => setShowReportModal(true)}
                                        className="btn btn-danger btn-large"
                                    >
                                        <FaExclamationTriangle /> Signaler Comme Volé / Perdu
                                    </button>
                                </div>
                            )}

                            {registration.status === 'reported_stolen' && (
                                <div className="info-box">
                                    <FaInfoCircle />
                                    <p>
                                        Cet appareil a déjà été signalé comme volé ou perdu.
                                        Il apparaît maintenant dans notre base de données des appareils signalés.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Report Modal */}
                {showReportModal && (
                    <div className="modal-overlay" onClick={() => setShowReportModal(false)}>
                        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                            <h2>Signaler Comme Volé / Perdu</h2>
                            <p>
                                Vous êtes sur le point de signaler cet appareil comme volé ou perdu.
                                Cette action ajoutera l'IMEI à notre liste noire.
                            </p>

                            <div className="form-group">
                                <label>Lieu de l'incident (Optionnel)</label>
                                <input
                                    type="text"
                                    name="location"
                                    value={reportData.location}
                                    onChange={handleReportChange}
                                    placeholder="Où l'appareil a-t-il été perdu/volé ?"
                                />
                            </div>

                            <div className="form-group">
                                <label>Description (Optionnel)</label>
                                <textarea
                                    name="description"
                                    value={reportData.description}
                                    onChange={handleReportChange}
                                    placeholder="Décrivez brièvement les circonstances..."
                                    rows="4"
                                />
                            </div>

                            <div className="modal-actions">
                                <button
                                    onClick={() => setShowReportModal(false)}
                                    className="btn btn-outline"
                                    disabled={reportLoading}
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleReportStolen}
                                    className="btn btn-danger"
                                    disabled={reportLoading}
                                >
                                    {reportLoading ? 'Signalement...' : 'Confirmer le Signalement'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
