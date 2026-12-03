import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { useAuth } from '../context/authContext.js';
import { ROLES, homeForRole } from '../utils/roles.js';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  const navItems = [
    { to: homeForRole(user.role), label: 'Tableau de bord', end: true },
  ];

  if (user.role === ROLES.CLIENT) {
    navItems.push({ to: '/client/magasins', label: 'Magasins' });
    navItems.push({ to: '/client/reservations', label: 'Mes réservations' });
  }

  if (user.role === ROLES.MANAGER) {
    navItems.push({ to: '/manager/materiels', label: 'Matériel' });
    navItems.push({ to: '/manager/reservations', label: 'Réservations' });
    navItems.push({ to: '/manager/planning', label: 'Planning' });
  }

  if (user.role === ROLES.ADMIN) {
    navItems.push({ to: '/admin/magasins', label: 'Magasins' });
    navItems.push({ to: '/admin/utilisateurs', label: 'Utilisateurs' });
    navItems.push({ to: '/admin/materiels', label: 'Matériel' });
    navItems.push({ to: '/admin/reservations', label: 'Réservations' });
    navItems.push({ to: '/admin/planning', label: 'Planning' });
  }

  const initials = `${user.prenom?.[0] ?? ''}${user.nom?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <div className="dashboard-header-inner">
          <Brand />
          <div className="user-info">
            <span className="badge badge-role">{user.role}</span>
            <span className="user-identity">
              <span className="avatar" aria-hidden="true">
                {initials || 'TS'}
              </span>
              <span>
                {user.prenom} {user.nom}
              </span>
            </span>
            <button
              type="button"
              className="button button-ghost button-small"
              onClick={handleLogout}
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <div className="dashboard-body">
        <nav className="dashboard-nav" aria-label="Navigation de l’espace">
          <p className="nav-hint">Navigation</p>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
