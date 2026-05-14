import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { Role } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: Role;         // Si précisé, vérifie le role exact
  requireAdmin?: boolean;      // Raccourci pour requiredRole="ADMIN"
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  requireAdmin = false,
}) => {
  const { isAuthenticated, isAdmin, hasRole, isLoading } = useAuth();
  const location = useLocation();

  // Spinner pendant la vérification de session
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Non connecté → redirige vers login en mémorisant la page demandée
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // Vérifie le role requis
  const roleRequired = requiredRole ?? (requireAdmin ? 'ADMIN' : null);
  if (roleRequired && !hasRole(roleRequired)) {
    // ADMIN tente d'accéder à une page USER uniquement → son dashboard
    if (isAdmin) return <Navigate to="/admin" replace />;
    // USER tente d'accéder à une page ADMIN → son dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};