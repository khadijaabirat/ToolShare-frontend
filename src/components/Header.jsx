import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';
import { homeForRole } from '../utils/roles.js';
import Brand from './Brand.jsx';

// Le menu public. Quand l'utilisateur est connecté, on lui propose son espace.
export default function Header() {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="app-header">
      <Brand />
      <nav className="top-nav" aria-label="Navigation principale">
        <NavLink to="/" end>
          Accueil
        </NavLink>
        {isAuthenticated ? (
          <NavLink to={homeForRole(user.role)}>Mon espace</NavLink>
        ) : (
          <NavLink to="/login">Connexion</NavLink>
        )}
      </nav>
    </header>
  );
}
