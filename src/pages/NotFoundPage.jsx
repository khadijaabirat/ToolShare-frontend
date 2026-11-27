import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="card message-page">
      <p className="eyebrow">Erreur 404</p>
      <h1>Page introuvable</h1>
      <p className="intro">
        L’adresse demandée n’existe pas ou a été déplacée.
      </p>
      <Link className="button button-primary" to="/">
        Retour à l’accueil
      </Link>
    </section>
  );
}
