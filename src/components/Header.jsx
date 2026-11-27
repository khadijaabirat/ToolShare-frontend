import { Link } from 'react-router-dom';

// Le menu public. Plus tard, on ajoutera un menu différent selon le rôle.
export default function Header() {
  return (
    <header className="app-header">
      <Link className="brand" to="/">
        Tool<span>Share</span>
      </Link>
      <nav className="top-nav" aria-label="Navigation principale">
        <Link to="/">Accueil</Link>
        <Link to="/login">Connexion</Link>
      </nav>
    </header>
  );
}
