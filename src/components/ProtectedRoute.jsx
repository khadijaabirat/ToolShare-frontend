import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';

// Gardien des routes privées.
// - sans connexion : retour vers /login
// - avec connexion mais mauvais rôle : page "Accès refusé"
// - sinon : on affiche la page demandée
export default function ProtectedRoute({ allowedRoles }) {
  const { user, status, isAuthenticated } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <p className="loading">Vérification de la session…</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/acces-refuse" replace />;
  }

  return <Outlet />;
}
