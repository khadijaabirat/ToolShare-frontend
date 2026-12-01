import { Link, Outlet, useNavigate } from 'react-router-dom';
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
    { to: homeForRole(user.role), label: 'Tableau de bord' },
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

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <Link className="brand" to="/">
          Tool<span>Share</span>
        </Link>
        <div className="user-info">
          <span className="badge">{user.role}</span>
          <span>{user.prenom} {user.nom}</span>
          <button type="button" className="button button-ghost" onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <div className="dashboard-body">
        <nav className="dashboard-nav" aria-label="Navigation de l’espace">
          {navItems.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
