import { STATUTS_MATERIEL, STATUTS_RESERVATION } from '../utils/labels.js';

// Affiche un badge coloré pour un statut venant de l'API.
export default function StatusBadge({ value }) {
  const label = STATUTS_RESERVATION[value] ?? STATUTS_MATERIEL[value] ?? value;
  const tone = String(value).toLowerCase().replace('_', '-');

  return <span className={`status-badge status-${tone}`}>{label ?? '—'}</span>;
}
