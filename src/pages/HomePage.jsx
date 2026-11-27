import { Link } from 'react-router-dom';

const espaces = [
  {
    titre: 'Client',
    description: 'Trouver du matériel, réserver un créneau et suivre ses réservations.',
  },
  {
    titre: 'Manager',
    description: 'Gérer le matériel de son magasin, les remises et les retours.',
  },
  {
    titre: 'Administrateur',
    description: 'Superviser les magasins, les comptes et toutes les réservations.',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero card">
        <p className="eyebrow">Matériel professionnel, près de chez vous</p>
        <h1>Réservez le bon outil, au bon moment.</h1>
        <p className="intro">
          ToolShare met en relation les magasins de matériel technique et leurs
          clients. Choisissez un magasin, réservez un équipement et suivez votre
          emprunt en quelques clics.
        </p>
        <Link className="button button-primary" to="/login">
          Se connecter
        </Link>
      </section>

      <section className="role-grid" aria-label="Les trois espaces">
        {espaces.map((espace) => (
          <article className="card role-card" key={espace.titre}>
            <h2>{espace.titre}</h2>
            <p>{espace.description}</p>
          </article>
        ))}
      </section>
    </>
  );
}
