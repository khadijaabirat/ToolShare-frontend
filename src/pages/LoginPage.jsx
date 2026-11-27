import { useState } from 'react';
import { Link } from 'react-router-dom';

// Formulaire "contrôlé" : c'est l'état React (useState) qui détient la valeur
// des champs, et l'attribut onChange la met à jour à chaque frappe.
export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(event) {
    event.preventDefault(); // empêche le rechargement de la page
    setMessage('Étape 3 : ce formulaire sera relié à POST /api/auth/login.');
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

        <button type="submit" className="button button-primary">
          Se connecter
        </button>
      </form>

      {message && <p className="notice">{message}</p>}
      <p className="form-footer">
        <Link to="/">← Retour à l’accueil</Link>
      </p>
    </section>
  );
}
