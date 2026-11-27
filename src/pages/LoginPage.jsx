import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';
import { getErrorMessage } from '../utils/apiHelpers.js';
import { homeForRole } from '../utils/roles.js';

// Formulaire "contrôlé" : c'est l'état React (useState) qui détient la valeur
// des champs, et l'attribut onChange la met à jour à chaque frappe.
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault(); // empêche le rechargement de la page
    setError('');
    setIsSubmitting(true);

    try {
      const connectedUser = await login(email, password);
      // On retourne à la page demandée avant la connexion, ou à l'espace du rôle.
      navigate(location.state?.from || homeForRole(connectedUser.role), {
        replace: true,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Impossible de se connecter.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card form-card">
      <h1>Connexion</h1>
      <p className="intro">Utilisez le compte créé par votre administrateur.</p>

      <form onSubmit={handleSubmit} className="form">
        <label htmlFor="email">Adresse e-mail</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nom@exemple.com"
          autoComplete="email"
          required
        />

        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />

        <button type="submit" className="button button-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Connexion…' : 'Se connecter'}
        </button>
      </form>

      {error && <p className="error-message" role="alert">{error}</p>}
      <p className="form-footer">
        <Link to="/">← Retour à l’accueil</Link>
      </p>
    </section>
  );
}
