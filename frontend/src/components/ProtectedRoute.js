import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

// allowedRole: 'admin' | 'user' | undefined (any logged-in user)
const ProtectedRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();

  if (loading) return <Loader />;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to their own home if they try to access the wrong role's area
    return <Navigate to={user.role === 'admin' ? '/admin' : '/books'} replace />;
  }

  return children;
};

export default ProtectedRoute;
