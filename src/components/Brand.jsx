import { Link } from 'react-router-dom';

// Logo commun à l'espace public et au back-office.
export default function Brand({ to = '/' }) {
  return (
    <Link className="brand" to={to} aria-label="ToolShare, retour à l’accueil">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M5 7.25h14M12 7.25V19M8.25 19h7.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="18.5" cy="17.5" r="1.75" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-word">
        Tool<span>Share</span>
      </span>
    </Link>
  );
}
