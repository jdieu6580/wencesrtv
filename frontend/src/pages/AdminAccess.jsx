import React from 'react';
import Admin from './Admin';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

export default function AdminAccess() {
    const { user } = useAuth();

    if (user && user.role === 'admin') {
        return <Admin />;
    }

    return <Navigate to="/" />;
}
