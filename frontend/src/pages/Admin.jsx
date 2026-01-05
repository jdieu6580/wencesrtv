import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import adminService from '../services/adminService';
import reportService from '../services/reportService';
import {
    FaChartPie, FaMobileAlt, FaUsers, FaClipboardList,
    FaTrash, FaCheck, FaBan, FaSearch,
    FaSync, FaExclamationTriangle, FaUserShield, FaHistory
} from 'react-icons/fa';
import { UPLOAD_BASE_URL } from '../utils/api';
import '../styles/Dashboard.css'; // Reuse some dashboard styles

export default function Admin() {
    const [activeTab, setActiveTab] = useState('stats');
    const [stats, setStats] = useState({});
    const [reports, setReports] = useState([]);
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [blacklist, setBlacklist] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReport, setSelectedReport] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [editData, setEditData] = useState({});

    const fetchData = async () => {
        setLoading(true);
        try {
            const [s, r, u, l, c, b, reg, hist] = await Promise.all([
                adminService.getStats(),
                reportService.getAllReports(),
                adminService.getUsers(),
                adminService.getLogs(),
                adminService.getContacts(),
                adminService.getBlacklist(),
                adminService.getRegistrations(),
                adminService.getHistory()
            ]);
            setStats(s);
            setReports(r);
            setUsers(u);
            setLogs(l);
            setContacts(c);
            setBlacklist(b);
            setRegistrations(reg.success ? reg.data : []);
            setHistory(hist.data || hist);
        } catch (err) {
            toast.error("Échec de la synchronisation des données.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDeleteBlacklist = async (id) => {
        if (!window.confirm("Retirer cet IMEI de la liste noire ? Cela mettra à jour les statistiques globales.")) return;
        try {
            await adminService.deleteBlacklistEntry(id);
            toast.success("IMEI retiré avec succès.");
            fetchData();
        } catch (err) {
            toast.error("Erreur de suppression.");
        }
    };

    const handleDeleteReport = async (id) => {
        if (!window.confirm("Supprimer définitivement ce signalement ?")) return;
        try {
            await adminService.deleteReport(id);
            toast.success("Signalement supprimé.");
            fetchData();
        } catch (err) {
            toast.error("Erreur de suppression.");
        }
    };

    const handleToggleCert = async (user) => {
        try {
            await adminService.updateUser(user.id, { ...user, is_certified: user.is_certified ? 0 : 1 });
            toast.success("Statut de certification mis à jour");
            fetchData();
        } catch (err) {
            toast.error("Erreur de mise à jour");
        }
    };

    const handleUpdateStatus = async (id, newStatus) => {
        try {
            await reportService.updateStatus(id, newStatus);
            toast.success("Statut mis à jour.");
            fetchData();
            setSelectedReport(null);
        } catch (err) {
            toast.error("Erreur de mise à jour.");
        }
    };

    const handleDeleteRegistration = async (id) => {
        if (!window.confirm("Supprimer définitivement cet enregistrement ?")) return;
        try {
            await adminService.deleteRegistration(id);
            toast.success("Enregistrement supprimé.");
            fetchData();
        } catch (err) {
            toast.error("Erreur de suppression.");
        }
    };

    const handleUpdateRegistration = async (e) => {
        e.preventDefault();
        try {
            await adminService.updateRegistration(editData.id, editData);
            toast.success("Enregistrement mis à jour.");
            setEditMode(false);
            fetchData();
        } catch (err) {
            toast.error("Erreur de mise à jour.");
        }
    };

    // Sub-components for better organization
    const StatsView = () => (
        <div className="stats-grid">
            <div className="stat-card">
                <h3>Téléphones Enregistrés</h3>
                <p>{stats.total_imeis || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: 'var(--dash-error)' }}>
                <h3>Signalements Vols</h3>
                <p style={{ color: 'var(--dash-error)' }}>{stats.total_stolen || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: 'var(--dash-success)' }}>
                <h3>Appareils Retrouvés</h3>
                <p style={{ color: 'var(--dash-success)' }}>{stats.total_found || 0}</p>
            </div>
            <div className="stat-card" style={{ borderLeftColor: 'var(--dash-blue-primary)' }}>
                <h3>Tests Techniciens</h3>
                <p>{stats.total_checks || 0}</p>
            </div>
            <div className="stat-card">
                <h3>Boutiques Partenaires</h3>
                <p>{stats.total_techs || 0}</p>
            </div>
        </div>
    );

    const ReportsView = () => (
        <div className="card" style={{ padding: '0' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0 }}>Gestion des Signalements</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Modèle</th>
                            <th>IMEI Principal</th>
                            <th>Propriétaire</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {reports.map(r => (
                            <tr key={r.id}>
                                <td>{new Date(r.created_at).toLocaleDateString()}</td>
                                <td><strong>{r.model || 'N/A'}</strong></td>
                                <td>{r.imei_confirmed}</td>
                                <td>{r.full_name}</td>
                                <td>
                                    <span className={`badge badge-${r.status === 'resolved' ? 'clean' : r.type}`}>
                                        {r.status === 'resolved' ? 'RÉSOLU' : (r.type === 'stolen' ? 'Volé' : 'Trouvé')}
                                    </span>
                                </td>
                                <td style={{ display: 'flex', gap: '5px' }}>
                                    <button onClick={() => setSelectedReport(r)} className="btn btn-outline" style={{ padding: '5px' }} title="Voir détails / Gérer"><FaSearch /></button>
                                    <button onClick={() => handleDeleteReport(r.id)} className="btn btn-outline" style={{ padding: '5px', color: 'red' }} title="Supprimer"><FaTrash /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const RegistrationsView = () => (
        <div className="card" style={{ padding: '0' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0 }}>Enregistrements de Propriété</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>IMEI 1</th>
                            <th>Propriétaire / Tél</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {registrations.map(reg => (
                            <tr key={reg.id}>
                                <td>{new Date(reg.created_at).toLocaleDateString()}</td>
                                <td><strong>{reg.imei_1}</strong></td>
                                <td>{reg.phone}<br /><small>{reg.email}</small></td>
                                <td>
                                    <span className={`badge badge-${reg.status === 'registered' ? 'clean' : 'stolen'}`}>
                                        {reg.status === 'registered' ? 'Sain' : 'SIGNALÉ'}
                                    </span>
                                </td>
                                <td style={{ display: 'flex', gap: '5px' }}>
                                    <a
                                        href={`http://localhost:5001/api/registration/certificate/${reg.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn btn-outline"
                                        style={{ padding: '5px', color: 'green' }}
                                        title="PDF"
                                    >
                                        <FaClipboardList />
                                    </a>
                                    <button
                                        onClick={() => {
                                            setEditData(reg);
                                            setEditMode(true);
                                        }}
                                        className="btn btn-outline"
                                        style={{ padding: '5px', color: '#1e3a8a' }}
                                        title="Modifier"
                                    >
                                        <FaSync />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteRegistration(reg.id)}
                                        className="btn btn-outline"
                                        style={{ padding: '5px', color: 'red' }}
                                        title="Supprimer"
                                    >
                                        <FaTrash />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const BlacklistView = () => (
        <div className="card" style={{ padding: '0' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #f1f5f9' }}>
                <h3 style={{ margin: 0 }}>Gestion de la Liste Noire (IMEI)</h3>
                <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '5px' }}>Supprimer un IMEI ici le retire du décompte global.</p>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Enregistré le</th>
                            <th>IMEI Principal</th>
                            <th>IMEI 2</th>
                            <th>Statut</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {blacklist.map(item => (
                            <tr key={item.id}>
                                <td>{new Date(item.created_at).toLocaleString()}</td>
                                <td style={{ fontWeight: '600' }}>{item.imei_confirmed}</td>
                                <td>{item.imei_2 || 'N/A'}</td>
                                <td>
                                    <span className={`badge badge-${item.status}`}>
                                        {item.status === 'stolen' ? 'BLOQUÉ' : 'SAIN'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        onClick={() => handleDeleteBlacklist(item.id)}
                                        className="btn btn-outline"
                                        style={{ color: 'red', border: 'none' }}
                                        title="Retirer de la liste noire"
                                    >
                                        <FaTrash />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {blacklist.length === 0 && (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Aucun IMEI bloqué.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const UsersView = () => (
        <div className="card" style={{ padding: '0' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #f1f5f9' }}>
                <h3 style={{ margin: 0 }}>Techniciens & Boutiques</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Nom/Boutique</th>
                            <th>Contact</th>
                            <th>Patente</th>
                            <th>Certifié</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.id}>
                                <td>{u.fullName}</td>
                                <td>{u.phone} <br /><small>{u.email}</small></td>
                                <td>{u.patente || 'N/A'}</td>
                                <td>
                                    <button
                                        onClick={() => handleToggleCert(u)}
                                        className={`badge ${u.is_certified ? 'badge-clean' : 'badge-suspended'}`}
                                        style={{ border: 'none', cursor: 'pointer' }}
                                    >
                                        {u.is_certified ? 'Certifié' : 'Non certifié'}
                                    </button>
                                </td>
                                <td>
                                    <span className={`badge ${u.status === 'active' ? 'badge-clean' : 'badge-stolen'}`}>
                                        {u.status === 'active' ? 'Actif' : 'Suspendu'}
                                    </span>
                                </td>
                                <td style={{ display: 'flex', gap: '5px' }}>
                                    <button
                                        onClick={async () => {
                                            const newStatus = u.status === 'active' ? 'suspended' : 'active';
                                            try {
                                                await adminService.updateUser(u.id, { ...u, status: newStatus });
                                                toast.success(`Utilisateur ${newStatus === 'active' ? 'activé' : 'suspendu'}`);
                                                fetchData();
                                            } catch (err) {
                                                toast.error("Erreur de mise à jour");
                                            }
                                        }}
                                        className="btn btn-outline"
                                        style={{ padding: '5px', color: u.status === 'active' ? 'orange' : 'green' }}
                                        title={u.status === 'active' ? 'Suspendre' : 'Activer'}
                                    >
                                        {u.status === 'active' ? <FaBan /> : <FaCheck />}
                                    </button>
                                    <button className="btn btn-outline" style={{ padding: '5px', color: 'red' }}><FaTrash /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const HistoryView = () => {
        const [searchTerm, setSearchTerm] = useState('');
        const [yearFilter, setYearFilter] = useState('');

        const filteredHistory = history.filter(item => {
            const matchesSearch = item.imei.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (item.details?.phone && item.details.phone.includes(searchTerm));
            const matchesYear = yearFilter ? new Date(item.date).getFullYear().toString() === yearFilter : true;
            return matchesSearch && matchesYear;
        });

        // Get unique years for filter
        const years = [...new Set(history.map(item => new Date(item.date).getFullYear()))].sort().reverse();

        return (
            <div className="card">
                <h3>Historique Global des IMEI</h3>
                <div className="filters-bar" style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
                    <div className="search-box" style={{ flex: 1, position: 'relative' }}>
                        <FaSearch style={{ position: 'absolute', left: '10px', top: '12px', color: '#94a3b8' }} />
                        <input
                            type="text"
                            placeholder="Rechercher par IMEI ou Téléphone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ width: '100%', padding: '10px 10px 10px 35px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                        />
                    </div>
                    <select
                        value={yearFilter}
                        onChange={(e) => setYearFilter(e.target.value)}
                        style={{ padding: '10px', borderRadius: '5px', border: '1px solid #cbd5e1' }}
                    >
                        <option value="">Toutes les années</option>
                        {years.map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                </div>

                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>IMEI (Principal)</th>
                                <th>Source</th>
                                <th>Statut Actuel</th>
                                <th>Détails</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHistory.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center' }}>Aucun historique trouvé.</td></tr>
                            ) : (
                                filteredHistory.map((item, index) => (
                                    <tr key={index}>
                                        <td>{new Date(item.date).toLocaleDateString()}</td>
                                        <td>
                                            <strong>{item.imei}</strong>
                                            {item.imei_2 && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Sec: {item.imei_2}</div>}
                                        </td>
                                        <td>{item.source}</td>
                                        <td>
                                            <span className={`badge badge-${item.status === 'registered' ? 'clean' :
                                                (item.status === 'clean' ? 'clean' :
                                                    (item.status === 'RÉSOLU' ? 'clean' : 'stolen'))
                                                }`}>
                                                {item.status === 'registered' ? 'Sain' :
                                                    (item.status === 'clean' ? 'Sain' : item.status)}
                                            </span>
                                        </td>
                                        <td style={{ fontSize: '0.9rem' }}>
                                            {item.details?.phone && <div>📞 {item.details.phone}</div>}
                                            {item.report_info && (
                                                <div style={{ marginTop: '5px', color: '#dc2626' }}>
                                                    ⚠️ Signalé par: {item.report_info.declarant} ({item.report_info.type})
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const ContactsView = () => (
        <div className="card" style={{ padding: '0' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #f1f5f9' }}>
                <h3 style={{ margin: 0 }}>Messages & Assistance</h3>
            </div>
            <div className="contacts-list" style={{ padding: '20px' }}>
                {contacts.length === 0 ? <p>Aucun message reçu.</p> : contacts.map(c => (
                    <div key={c.id} style={{
                        padding: '15px',
                        border: '1px solid #f1f5f9',
                        borderRadius: '10px',
                        marginBottom: '15px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                            <strong>{c.name} ({c.email})</strong>
                            <small>{new Date(c.created_at).toLocaleString()}</small>
                        </div>
                        <div style={{ fontWeight: 'bold', color: '#1e3a8a', marginBottom: '5px' }}>Sujet: {c.subject}</div>
                        <p style={{ margin: '0 0 10px 0', color: '#475569' }}>{c.message}</p>
                        <button
                            onClick={async () => {
                                if (window.confirm("Supprimer ce message ?")) {
                                    await adminService.deleteContact(c.id);
                                    fetchData();
                                }
                            }}
                            className="btn btn-outline"
                            style={{ color: 'red', fontSize: '0.8rem' }}
                        >
                            Supprimer
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );

    const LogsView = () => (
        <div className="card">
            <h3>Journal d'Audit Système</h3>
            <div className="logs-list" style={{ marginTop: '20px' }}>
                {logs.map(log => (
                    <div key={log.id} style={{
                        padding: '12px',
                        borderBottom: '1px solid #f1f5f9',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.9rem'
                    }}>
                        <div>
                            <strong style={{ color: 'var(--dash-blue-dark)' }}>{log.action}</strong> - {log.details}
                        </div>
                        <div style={{ color: '#64748b' }}>
                            {log.adminName} | {new Date(log.created_at).toLocaleString()}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="admin-layout" style={{
            display: 'flex',
            minHeight: '100vh',
            backgroundColor: '#f8fafc',
            flexDirection: window.innerWidth < 768 ? 'column' : 'row'
        }}>
            {/* Admin Sidebar */}
            <div className="admin-sidebar" style={{
                width: window.innerWidth < 768 ? '100%' : '260px',
                backgroundColor: '#1e3a8a',
                color: 'white',
                padding: '20px 0',
                display: 'flex',
                flexDirection: window.innerWidth < 768 ? 'row' : 'column',
                overflowX: window.innerWidth < 768 ? 'auto' : 'visible'
            }}>
                <div style={{
                    padding: window.innerWidth < 768 ? '0 20px' : '0 20px 30px',
                    borderBottom: window.innerWidth < 768 ? 'none' : '1px solid rgba(255,255,255,0.1)',
                    marginBottom: window.innerWidth < 768 ? '0' : '20px',
                    display: window.innerWidth < 768 ? 'none' : 'block'
                }}>
                    <h2 style={{ fontSize: '1.2rem', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FaUserShield /> Admin Panel
                    </h2>
                </div>

                <nav className="admin-nav">
                    {[
                        { id: 'stats', label: 'Vue Globale', icon: <FaChartPie /> },
                        { id: 'history', label: 'Historique', icon: <FaHistory /> },
                        { id: 'reports', label: 'Signalements', icon: <FaMobileAlt /> },
                        { id: 'blacklist', label: 'Liste Noire', icon: <FaBan /> },
                        { id: 'registrations', label: 'Enregistrements', icon: <FaClipboardList /> },
                        { id: 'users', label: 'Techniciens', icon: <FaUsers /> },
                        { id: 'messages', label: 'Messages', icon: <FaSync /> },
                        { id: 'logs', label: 'Journal Logs', icon: <FaSync /> }
                    ].map(item => (
                        <div
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            style={{
                                padding: '15px 25px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '15px',
                                backgroundColor: activeTab === item.id ? 'rgba(255,255,255,0.1)' : 'transparent',
                                borderLeft: activeTab === item.id ? '4px solid #3b82f6' : '4px solid transparent',
                                transition: 'all 0.2s'
                            }}
                        >
                            {item.icon} {item.label}
                        </div>
                    ))}
                </nav>

                <div style={{ marginTop: 'auto', padding: '20px' }}>
                    <div className="warning-box" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)', color: '#fbbf24', fontSize: '0.8rem' }}>
                        <FaExclamationTriangle /> Mode Haute Sécurité Actif
                    </div>
                </div>
            </div>

            {/* Admin Content Area */}
            <div className="admin-main" style={{ flex: 1, padding: '40px', overflowY: 'auto' }}>
                <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                    <h2 style={{ color: '#1e3a8a', margin: 0 }}>
                        {activeTab === 'stats' && 'Statistiques Globales'}
                        {activeTab === 'history' && 'Historique Unifié des Appareils'}
                        {activeTab === 'reports' && 'Gestion de la Base de Données Devices'}
                        {activeTab === 'blacklist' && 'Administration de la Liste Noire'}
                        {activeTab === 'registrations' && 'Base des Enregistrements Propriétaires'}
                        {activeTab === 'users' && 'Administration des Partenaires'}
                        {activeTab === 'messages' && 'Messagerie & Assistance'}
                        {activeTab === 'logs' && 'Audits et Sécurité'}
                    </h2>
                    <button onClick={fetchData} className="btn btn-primary"><FaSync /> Actualiser</button>
                </header>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '100px' }}>
                        <FaSync className="spin" style={{ fontSize: '3rem', color: '#3b82f6' }} />
                        <p style={{ marginTop: '20px' }}>Chargement des données administratives...</p>
                    </div>
                ) : (
                    <>
                        {activeTab === 'stats' && <StatsView />}
                        {activeTab === 'history' && <HistoryView />}
                        {activeTab === 'reports' && <ReportsView />}
                        {activeTab === 'blacklist' && <BlacklistView />}
                        {activeTab === 'registrations' && <RegistrationsView />}
                        {activeTab === 'users' && <UsersView />}
                        {activeTab === 'messages' && <ContactsView />}
                        {activeTab === 'logs' && <LogsView />}
                    </>
                )}
            </div>

            {/* Edit Registration Modal */}
            {editMode && (
                <div className="modal-overlay" style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ maxWidth: '600px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3>Modifier Enregistrement</h3>
                        <form onSubmit={handleUpdateRegistration}>
                            <div className="form-group" style={{ marginBottom: '15px' }}>
                                <label>IMEI 1</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={editData.imei_1}
                                    onChange={(e) => setEditData({ ...editData, imei_1: e.target.value })}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '15px' }}>
                                <label>Téléphone</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={editData.phone}
                                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '15px' }}>
                                <label>Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    value={editData.email}
                                    onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '15px' }}>
                                <label>Lieu d'achat</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={editData.purchase_location}
                                    onChange={(e) => setEditData({ ...editData, purchase_location: e.target.value })}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '15px' }}>
                                <label>Statut</label>
                                <select
                                    className="form-control"
                                    value={editData.status}
                                    onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                                >
                                    <option value="registered">Sain</option>
                                    <option value="reported_stolen">Volé</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                                <button type="submit" className="btn btn-primary">Enregistrer</button>
                                <button type="button" onClick={() => setEditMode(false)} className="btn btn-outline">Annuler</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Report Details Modal */}
            {selectedReport && (
                <div className="modal-overlay" style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ maxWidth: '600px', width: '90%', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3>Détails du Signalement</h3>
                        <p><strong>IMEI 1:</strong> {selectedReport.imei_confirmed}</p>
                        {selectedReport.imei_2 && <p><strong>IMEI 2:</strong> {selectedReport.imei_2}</p>}
                        <p><strong>Modèle:</strong> {selectedReport.model}</p>
                        <p><strong>Date de l'événement:</strong> {selectedReport.event_date}</p>
                        <p><strong>Localisation:</strong> {selectedReport.location}</p>
                        <p><strong>Description:</strong> {selectedReport.description}</p>
                        <hr />
                        <p><strong>Propriétaire:</strong> {selectedReport.full_name}</p>
                        <p><strong>Téléphone:</strong> {selectedReport.phone}</p>
                        <p><strong>Email:</strong> {selectedReport.email || 'N/A'}</p>

                        {selectedReport.image_path && (
                            <div style={{ marginTop: '20px' }}>
                                <strong>Pièce jointe :</strong>
                                <img
                                    src={`${UPLOAD_BASE_URL}${selectedReport.image_path}`}
                                    alt="Preuve signalement"
                                    style={{ width: '100%', borderRadius: '10px', marginTop: '10px' }}
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                />
                            </div>
                        )}

                        <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                            <button
                                onClick={() => handleUpdateStatus(selectedReport.id, 'resolved')}
                                className="btn btn-primary"
                                disabled={selectedReport.status === 'resolved'}
                            >
                                Marquer comme Résolu
                            </button>
                            <button
                                onClick={() => {
                                    handleDeleteReport(selectedReport.id);
                                    setSelectedReport(null);
                                }}
                                className="btn btn-outline"
                                style={{ color: 'red', borderColor: 'red' }}
                            >
                                Supprimer
                            </button>
                            <button onClick={() => setSelectedReport(null)} className="btn btn-outline">Fermer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
