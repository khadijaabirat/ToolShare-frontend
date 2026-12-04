import { Link } from 'react-router-dom';

const etapes = [
  {
    numero: '01',
    titre: 'Choisissez un magasin',
    description:
      'Parcourez les magasins disponibles et découvrez leur catalogue de matériel.',
  },
  {
    numero: '02',
    titre: 'Réservez vos dates',
    description:
      'Sélectionnez un équipement, indiquez votre créneau et confirmez la réservation.',
  },
  {
    numero: '03',
    titre: 'Suivez votre emprunt',
    description:
      'Retrouvez le statut, les détails du retrait et la date de retour au même endroit.',
  },
];

const espaces = [
  {
    index: '01',
    titre: 'Client',
    description:
      'Trouvez du matériel, réservez un créneau et suivez tous vos emprunts.',
    meta: 'Réserver et suivre',
  },
  {
    index: '02',
    titre: 'Manager',
    description:
      'Gérez le catalogue du magasin, les remises, les retours et le planning.',
    meta: 'Organiser le quotidien',
  },
  {
    index: '03',
    titre: 'Administrateur',
    description:
      'Supervisez les magasins, les comptes et l’ensemble des réservations.',
    meta: 'Piloter l’activité',
  },
];

function ToolIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.6 4.6 19.4 9.4 16.7 12 12 7.3l2.6-2.7Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="m12.2 7.1-7.4 7.4a2.25 2.25 0 0 0 0 3.2l1.5 1.5a2.25 2.25 0 0 0 3.2 0l7.4-7.4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="home">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-copy">
          <p className="eyebrow">Location de matériel professionnel</p>
          <h1 id="home-title">
            Le bon outil, <em>au bon moment.</em>
          </h1>
          <p className="intro">
            Choisissez un magasin, réservez votre matériel et suivez chaque emprunt
            depuis un seul espace clair, pensé pour le terrain.
          </p>

          <div className="home-actions">
            <Link className="button button-primary" to="/login">
              Commencer une réservation
              <span aria-hidden="true">→</span>
            </Link>
            <a className="button button-ghost" href="#comment-ca-marche">
              Comment ça marche
            </a>
          </div>

          <div className="home-metrics" aria-label="ToolShare en quelques chiffres">
            <div>
              <strong>3</strong>
              <span>espaces dédiés</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>suivi en ligne</span>
            </div>
            <div>
              <strong>1</strong>
              <span>parcours simple</span>
            </div>
          </div>
        </div>

        <aside className="home-visual" aria-label="Aperçu d’une réservation ToolShare">
          <span className="visual-badge visual-badge-top">
            <span className="visual-dot" aria-hidden="true" />
            Matériel disponible
          </span>

          <div className="reservation-preview">
            <div className="preview-card-head">
              <div>
                <p className="preview-kicker">Réservation</p>
                <strong>#TS-2048</strong>
              </div>
              <span className="preview-status">
                <span aria-hidden="true" />
                Confirmée
              </span>
            </div>

            <div className="preview-tool">
              <span className="preview-tool-icon" aria-hidden="true">
                <ToolIcon />
              </span>
              <div>
                <strong>Perceuse à percussion</strong>
                <span>Atelier Nord · Lyon</span>
              </div>
            </div>

            <div className="preview-dates">
              <div>
                <span>Début</span>
                <strong>12 juin</strong>
              </div>
              <span className="preview-arrow" aria-hidden="true">
                →
              </span>
              <div>
                <span>Retour</span>
                <strong>15 juin</strong>
              </div>
            </div>

            <div className="preview-progress" aria-hidden="true">
              <span />
            </div>

            <div className="preview-footer">
              <div className="preview-user">
                <span className="preview-avatar" aria-hidden="true">
                  TS
                </span>
                <div>
                  <strong>Client ToolShare</strong>
                  <span className="preview-meta">Retrait demain · 09:00</span>
                </div>
              </div>
              <span className="preview-link">
                Détails <span aria-hidden="true">→</span>
              </span>
            </div>
          </div>

          <span className="visual-badge visual-badge-bottom">
            <strong>Simple</strong>
            <span>à suivre</span>
          </span>
        </aside>
      </section>

      <section
        className="home-section"
        id="comment-ca-marche"
        aria-labelledby="steps-title"
      >
        <div className="home-section-head">
          <div>
            <p className="eyebrow">Comment ça marche</p>
            <h2 id="steps-title">Trois étapes, un emprunt.</h2>
          </div>
          <p>
            Un parcours lisible du premier clic jusqu’au retour du matériel, sans
            sortir de l’application.
          </p>
        </div>

        <ol className="home-steps">
          {etapes.map((etape) => (
            <li className="home-step" key={etape.numero}>
              <span className="home-step-number" aria-hidden="true">
                {etape.numero}
              </span>
              <h3>{etape.titre}</h3>
              <p>{etape.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-section" id="espaces" aria-labelledby="roles-title">
        <div className="home-section-head">
          <div>
            <p className="eyebrow">Trois espaces</p>
            <h2 id="roles-title">Chacun son tableau de bord.</h2>
          </div>
          <p>
            Une même interface, des permissions adaptées à chaque rôle et un langage
            visuel cohérent.
          </p>
        </div>

        <div className="home-roles">
          {espaces.map((espace) => (
            <Link
              className="home-role"
              to="/login"
              key={espace.titre}
              aria-label={`Se connecter à l’espace ${espace.titre}`}
            >
              <span className="home-role-top">
                <span className="home-role-index">{espace.index}</span>
                <span className="home-role-arrow" aria-hidden="true">
                  ↗
                </span>
              </span>
              <h3>{espace.titre}</h3>
              <p>{espace.description}</p>
              <span className="home-role-meta">{espace.meta}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-cta" aria-labelledby="cta-title">
        <div>
          <p className="eyebrow">Prêt à commencer ?</p>
          <h2 id="cta-title">Un espace, tous vos emprunts.</h2>
          <p>
            Connectez-vous pour réserver, gérer le matériel ou superviser l’activité
            de vos magasins.
          </p>
        </div>
        <Link className="button button-primary" to="/login">
          Se connecter
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
