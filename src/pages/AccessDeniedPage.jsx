import { Link } from 'react-router-dom';

export default function AccessDeniedPage() {
  return (
    <section className="card message-page">
      <p className="eyebrow">Erreur 403</p>
      <h1>Accès refusé</h1>
      <p className="intro">
        Vous n’avez pas les permissions nécessaires pour ouvrir cette page.
      </p>
      <Link className="button button-primary" to="/">
        Retour à l’accueil
      </Link>
    </section>
  );
}
