import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import imeiService from '../services/imeiService';
import { toast } from 'react-toastify';
import { FaShieldAlt, FaHistory, FaStore, FaExclamationTriangle, FaCheckCircle, FaTimesCircle, FaBell, FaSync } from 'react-icons/fa';
import reportService from '../services/reportService';
import '../styles/Dashboard.css';

export default function Dashboard() {
    const { user } = useAuth();
    const [imei, setImei] = useState('');
    const [result, setResult] = useState(null);
    const [history, setHistory] = useState([]);
    const [stats, setStats] = useState({ total: 0, stolen: 0, clean: 0, last_check: null });
    const [recentStolen, setRecentStolen] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingAlerts, setLoadingAlerts] = useState(false);

    // Profile Management State
    const [editProfileMode, setEditProfileMode] = useState(false);
    const [changePasswordMode, setChangePasswordMode] = useState(false);
    const [profileData, setProfileData] = useState({ fullName: '', phone: '' });
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

    const fetchHistory = async () => {
        try {
            const data = await imeiService.getHistory();
            setHistory(data || []);
        } catch (err) {
            console.error("Erreur historique", err);
        }
    };

    const fetchStats = async () => {
        try {
            const data = await imeiService.getTechStats();
            setStats(data || { total: 0, stolen: 0, clean: 0, last_check: null });
        } catch (err) {
            console.error("Erreur stats", err);
        }
    };

    const fetchRecentAlerts = async () => {
        setLoadingAlerts(true);
        try {
            const data = await reportService.getRecentStolenReports();
            setRecentStolen(data || []);
        } catch (err) {
            console.error("Erreur alertes", err);
        } finally {
            setLoadingAlerts(false);
        }
    };

    const fetchData = async () => {
        // Run them in parallel but catch them individually
        fetchHistory();
        fetchStats();
        fetchRecentAlerts();
    };

    useEffect(() => {
        fetchData();
        // Optional: Auto-refresh alerts every 5 minutes
        const interval = setInterval(fetchRecentAlerts, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, []);

    const handleVerify = async (e) => {
        e.preventDefault();
        if (!imei) return;
        setLoading(true);
        try {
            const res = await imeiService.checkAndLog(imei);
            setResult(res);
            fetchData(); // Refresh history and stats
            if (res.status === 'stolen') {
                toast.error("ALERTE : Appareil signalé VOLÉ !");
            } else {
                toast.success("Appareil conforme.");
            }
        } catch (err) {
            toast.error("Erreur de vérification.");
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const res = await authService.updateProfile(profileData);
            if (res.data.success) {
                toast.success('Profil mis à jour');
                setEditProfileMode(false);
                // Force specific reload or update context if possible, otherwise simple refresh
                window.location.reload();
            }
        } catch (err) {
            toast.error("Erreur de mise à jour");
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error("Les mots de passe ne correspondent pas");
        }
        try {
            await authService.changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            toast.success("Mot de passe modifié avec succès");
            setChangePasswordMode(false);
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || "Erreur de modification");
        }
    };

    const openProfileEdit = () => {
        setProfileData({ fullName: user.fullName, phone: user.phone });
        setEditProfileMode(true);
    };

    return (
        <div className="dashboard-container">
            <div className="container">
                {/* Welcome Section */}
                <div className="welcome-section">
                    <h1>Bienvenue, {user?.fullName || "Technicien"}</h1>
                    <p style={{ color: '#64748b' }}>Espace professionnel certifié - {user?.patente || "ID N/A"}</p>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <h3>Total Vérifications</h3>
                        <p>{stats.total || 0}</p>
                    </div>
                    <div className="stat-card" style={{ borderLeftColor: 'var(--dash-error)' }}>
                        <h3>Signalés Volés</h3>
                        <p style={{ color: 'var(--dash-error)' }}>{stats.stolen || 0}</p>
                    </div>
                    <div className="stat-card" style={{ borderLeftColor: 'var(--dash-success)' }}>
                        <h3>Appareils Sains</h3>
                        <p style={{ color: 'var(--dash-success)' }}>{stats.clean || 0}</p>
                    </div>
                    <div className="stat-card" style={{ borderLeftColor: '#f59e0b' }}>
                        <h3>Dernière Activité</h3>
                        <p style={{ fontSize: '1rem' }}>
                            {stats.last_check ? new Date(stats.last_check).toLocaleString() : "Aucune"}
                        </p>
                    </div>
                </div>

                {/* Main Verification Tool */}
                <div className="verify-section">
                    <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <FaShieldAlt style={{ color: 'var(--dash-blue-primary)' }} />
                        Vérification de Sécurité IMEI
                    </h2>
                    <p>Saisissez l'IMEI de l'appareil avant toute intervention technique.</p>

                    <form onSubmit={handleVerify} className="verify-input-group">
                        <input
                            type="text"
                            placeholder="Entrez IMEI (15 chiffres)"
                            value={imei}
                            onChange={(e) => setImei(e.target.value)}
                            maxLength={15}
                        />
                        <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '0 2rem' }}>
                            {loading ? 'Vérification...' : 'Vérifier'}
                        </button>
                    </form>

                    {result && (
                        <div className={`result-display ${result.status}`}>
                            {result.status === 'stolen' ? (
                                <><FaTimesCircle /> ATTENTION : Cet appareil est signalé comme VOLÉ ou PERDU.</>
                            ) : (
                                <><FaCheckCircle /> AUCUN SIGNALEMENT : L'appareil est conforme à notre base de données.</>
                            )}
                        </div>
                    )}
                </div>

                {/* Recent Stolen Alerts Section */}
                <div className="alerts-section">
                    <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: 0, color: 'var(--dash-error)' }}>
                            <FaBell className="pulse" />
                            Alertes Vols Récents (72h)
                        </h3>
                        <button
                            onClick={fetchRecentAlerts}
                            className="btn-icon"
                            disabled={loadingAlerts}
                            title="Actualiser les alertes"
                            style={{ padding: '8px', display: 'flex', alignItems: 'center' }}
                        >
                            <FaSync className={loadingAlerts ? 'spin' : ''} />
                        </button>
                    </div>

                    <div className="alerts-list">
                        {loadingAlerts && recentStolen.length === 0 ? (
                            <div className="no-alerts">
                                <FaSync className="spin" style={{ fontSize: '2rem', opacity: 0.5 }} />
                                <p>Recherche de nouveaux signalements...</p>
                            </div>
                        ) : recentStolen.length > 0 ? (
                            recentStolen.map(report => (
                                <div key={report.id} className="alert-item">
                                    <div className="alert-icon">
                                        <FaExclamationTriangle />
                                    </div>
                                    <div className="alert-content">
                                        <div className="alert-header">
                                            <span className="alert-model">{report.model}</span>
                                            <span className="alert-time">{new Date(report.created_at).toLocaleString()}</span>
                                        </div>
                                        <div className="alert-details">
                                            <p className="alert-imei"><strong>IMEI :</strong> {report.imei_confirmed}</p>
                                            <p className="alert-location"><strong>Lieu :</strong> {report.location} ({report.event_date})</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="no-alerts">
                                <FaCheckCircle style={{ color: 'var(--dash-success)', fontSize: '2rem' }} />
                                <p>Aucun nouveau vol signalé ces dernières 72 heures.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* History Table */}
                <div className="history-section">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
                        <FaHistory style={{ color: 'var(--dash-blue-primary)' }} />
                        Historique Légal des Vérifications
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="history-table">
                            <thead>
                                <tr>
                                    <th>Date et Heure</th>
                                    <th>IMEI Vérifié</th>
                                    <th>Résultat</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map(row => (
                                    <tr key={row.id}>
                                        <td>{new Date(row.created_at).toLocaleString()}</td>
                                        <td style={{ fontWeight: '600' }}>{row.imei}</td>
                                        <td>
                                            <span className={`badge badge-${row.result === 'stolen' ? 'stolen' : 'success'}`}>
                                                {row.result === 'stolen' ? 'Volé' : 'Conforme'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {history.length === 0 && (
                                    <tr>
                                        <td colSpan="3" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                                            Aucune vérification effectuée pour le moment.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Bottom Profile & Warning */}
                <div className="profile-section">
                    <div className="card">
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                            <FaStore style={{ color: 'var(--dash-blue-primary)' }} /> Profil de la Boutique
                        </h3>
                        <p><strong>Nom :</strong> {user?.fullName}</p>
                        <p><strong>Patente/ID :</strong> {user?.patente}</p>
                        <p><strong>Contact :</strong> {user?.phone} | {user?.email}</p>
                        <hr style={{ margin: '1rem 0', opacity: 0.1 }} />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--dash-success)', fontWeight: '600' }}>
                            <FaCheckCircle /> Statut : Partenaire Certifié
                        </div>
                        <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                            <button onClick={openProfileEdit} className="btn btn-outline" style={{ fontSize: '0.9rem', padding: '8px 15px' }}>Modifier Profil</button>
                            <button onClick={() => setChangePasswordMode(true)} className="btn btn-outline" style={{ fontSize: '0.9rem', padding: '8px 15px' }}>Changer Mot de passe</button>
                        </div>
                    </div>

                    <div className="warning-box">
                        <FaExclamationTriangle style={{ fontSize: '2rem' }} />
                        <p>
                            <strong>RAPPEL LÉGAL :</strong> Toute réparation, modification ou revente d'un appareil signalé comme volé engage
                            votre responsabilité pénale. En cas de doute, refusez l'intervention.
                        </p>
                    </div>
                </div>
            </div>
            {/* Edit Profile Modal */}
            {
                editProfileMode && (
                    <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div className="card" style={{ maxWidth: '500px', width: '90%' }}>
                            <h3>Modifier le Profil</h3>
                            <form onSubmit={handleUpdateProfile}>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Nom Complet</label>
                                    <input className="form-control" value={profileData.fullName} onChange={e => setProfileData({ ...profileData, fullName: e.target.value })} required />
                                </div>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Téléphone</label>
                                    <input className="form-control" value={profileData.phone} onChange={e => setProfileData({ ...profileData, phone: e.target.value })} required />
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="submit" className="btn btn-primary">Enregistrer</button>
                                    <button type="button" onClick={() => setEditProfileMode(false)} className="btn btn-outline">Annuler</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }

            {/* Change Password Modal */}
            {
                changePasswordMode && (
                    <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div className="card" style={{ maxWidth: '500px', width: '90%' }}>
                            <h3>Changer Mot de passe</h3>
                            <form onSubmit={handleChangePassword}>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Mot de passe actuel</label>
                                    <input type="password" className="form-control" value={passwordData.currentPassword} onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })} required />
                                </div>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Nouveau mot de passe</label>
                                    <input type="password" className="form-control" value={passwordData.newPassword} onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })} required minLength={6} />
                                </div>
                                <div className="form-group" style={{ marginBottom: '15px' }}>
                                    <label>Confirmer nouveau mot de passe</label>
                                    <input type="password" className="form-control" value={passwordData.confirmPassword} onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} required />
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="submit" className="btn btn-primary">Modifier</button>
                                    <button type="button" onClick={() => setChangePasswordMode(false)} className="btn btn-outline">Annuler</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
