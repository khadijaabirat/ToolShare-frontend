import { Link } from 'react-router-dom';

const espaces = [
  {
    index: '01',
    titre: 'Client',
    description: 'Trouver du matériel, réserver un créneau et suivre ses réservations.',
  },
  {
    index: '02',
    titre: 'Manager',
    description: 'Gérer le matériel de son magasin, les remises et les retours.',
  },
  {
    index: '03',
    titre: 'Administrateur',
    description: 'Superviser les magasins, les comptes et toutes les réservations.',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero card">
        <div className="hero-copy">
          <p className="eyebrow">Matériel professionnel, près de chez vous</p>
          <h1>Réservez le bon outil, au bon moment.</h1>
          <p className="intro">
            ToolShare met en relation les magasins de matériel technique et leurs
            clients. Choisissez un magasin, réservez un équipement et suivez votre
            emprunt en quelques clics.
          </p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/login">
              Se connecter
            </Link>
            <a className="button button-ghost" href="#espaces">
              Découvrir les espaces
            </a>
          </div>
        </div>

        <aside className="hero-panel" aria-label="Charte ToolShare">
          <p className="hero-panel-label">Charte ToolShare · 2026</p>
          <div className="hero-swatches">
            <div className="hero-swatch hero-swatch-copper">
              <strong>Cuivre</strong>
              <code>#A33900</code>
            </div>
            <div className="hero-swatch hero-swatch-light">
              <strong>Base claire</strong>
              <code>#F5F5F5</code>
            </div>
          </div>
          <p className="hero-note">
            Bleu nuit <code>#0F172A</code> — une base claire, un accent cuivré et
            des repères de statut lisibles.
          </p>
          <div className="hero-statuses" aria-label="Couleurs des statuts">
            <span className="hero-status hero-status-green">Confirmée</span>
            <span className="hero-status hero-status-amber">En cours</span>
            <span className="hero-status hero-status-blue">Terminée</span>
          </div>
        </aside>
      </section>

      <section className="role-section" id="espaces" aria-label="Les trois espaces">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Trois espaces</p>
            <h2>Un outil pour chaque rôle.</h2>
          </div>
          <p className="section-note">
            Du client au gestionnaire, chaque espace garde le même langage visuel.
          </p>
        </div>

        <div className="role-grid">
          {espaces.map((espace) => (
            <article className="card role-card" key={espace.titre}>
              <span className="role-index" aria-hidden="true">
                {espace.index}
              </span>
              <h2>{espace.titre}</h2>
              <p>{espace.description}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
