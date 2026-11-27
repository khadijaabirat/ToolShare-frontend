// Étape 1 : un premier écran très simple pour vérifier que React fonctionne.
// Plus tard, ce composant accueillera le routeur et les layouts par rôle.
const etapes = [
  'Squelette Vite + React et dépendances installées',
  'Navigation (React Router) et pages publiques',
  'Connexion, session (Context API) et routes protégées',
  'Magasins et catalogue reliés à l’API (React Query)',
  'Formulaire de réservation et gestion des conflits',
  'Espace Client : mes réservations',
  'Espace Manager : remises et retours',
  'Espace Administrateur : supervision',
  'Tests, sécurité et responsive',
  'Docker et pipeline CI/CD',
];

export default function App() {
  return (
    <main className="app-shell">
      <header className="app-header">
        <span className="brand">
          Tool<span>Share</span>
        </span>
        <span className="badge">Étape 1 terminée</span>
      </header>

      <section className="card">
        <h1>Bienvenue sur ToolShare 👋</h1>
        <p className="intro">
          L’application React est initialisée. On va maintenant avancer étape par
          étape, du plus simple au plus complet.
        </p>

        <h2>Notre feuille de route</h2>
        <ol className="roadmap">
          {etapes.map((etape, index) => (
            <li key={etape}>
              <span className="step-number">{index + 1}</span>
              {etape}
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
