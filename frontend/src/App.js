import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './layouts/Layout';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import Home from './pages/Home';
import Report from './pages/Report';
import Check from './pages/Check';
import Found from './pages/Found';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Admin from './pages/Admin';
import AdminAccess from './pages/AdminAccess';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import RegisterDevice from './pages/RegisterDevice';
import RetrieveDevice from './pages/RetrieveDevice';
import AdminPaymentConfig from './pages/AdminPaymentConfig';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <ErrorBoundary>
            <Router>
                <Layout>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/check" element={<Check />} />
                        <Route path="/report" element={<Report />} />
                        <Route path="/found" element={<Found />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/register-device" element={<RegisterDevice />} />
                        <Route path="/retrieve-device" element={<RetrieveDevice />} />
                        <Route path="/admin" element={
                            <ProtectedRoute role="admin">
                                <AdminAccess />
                            </ProtectedRoute>
                        } />
                        <Route path="/admin/config-payment" element={
                            <ProtectedRoute role="admin">
                                <AdminPaymentConfig />
                            </ProtectedRoute>
                        } />
                        <Route path="/dashboard" element={
                            <ProtectedRoute>
                                <Dashboard />
                            </ProtectedRoute>
                        } />
                        <Route path="/adminwenceslas" element={<AdminLogin />} />
                    </Routes>
                </Layout>
            </Router>
        </ErrorBoundary>
    );
}

export default App;
