import { Link } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';

const quickActions = [
  {
    index: '01',
    to: '/client/magasins',
    title: 'Parcourir les magasins',
    description: 'Trouver un magasin et découvrir son catalogue de matériel.',
  },
  {
    index: '02',
    to: '/client/reservations',
    title: 'Suivre mes réservations',
    description: 'Consulter les créneaux, les statuts et les détails de chaque emprunt.',
  },
];

export default function ClientHomePage() {
  const { user } = useAuth();

  return (
    <>
      <section className="card">
        <div className="page-heading">
          <div>
            <p className="eyebrow">Espace Client</p>
            <h1>Bonjour {user?.prenom ?? ''} 👋</h1>
          </div>
          <span className="badge badge-role">Compte {user?.role ?? 'Utilisateur'}</span>
        </div>
        <p className="intro">
          Votre espace est prêt. Choisissez un magasin, réservez un équipement puis
          suivez votre emprunt depuis la même interface.
        </p>

        <div className="quick-grid">
          {quickActions.map((action) => (
            <Link className="quick-card" to={action.to} key={action.to}>
              <span className="quick-index" aria-hidden="true">
                {action.index}
              </span>
              <strong>{action.title}</strong>
              <span>{action.description}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
