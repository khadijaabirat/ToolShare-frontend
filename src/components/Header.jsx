import { Link } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';
import { homeForRole } from '../utils/roles.js';

// Le menu public. Quand l'utilisateur est connecté, on lui propose son espace.
export default function Header() {
  const { isAuthenticated, user } = useAuth();

  return (
    <header className="app-header">
      <Link className="brand" to="/">
        Tool<span>Share</span>
      </Link>
      <nav className="top-nav" aria-label="Navigation principale">
        <Link to="/">Accueil</Link>
        {isAuthenticated ? (
          <Link to={homeForRole(user.role)}>Mon espace</Link>
        ) : (
          <Link to="/login">Connexion</Link>
        )}
      </nav>
    </header>
  );
}
