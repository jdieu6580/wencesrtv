import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) return <div>Chargement...</div>;

    if (!isAuthenticated) return <Navigate to="/login" />;

    if (role && user.role !== role) {
        return <Navigate to="/" />;
    }

    return children;
}
