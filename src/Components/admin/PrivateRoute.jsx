import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Protege rutas del panel admin.
 * Si no hay token en sessionStorage redirige al login.
 */
export default function PrivateRoute({ children }) {
  const token = sessionStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return children;
}
