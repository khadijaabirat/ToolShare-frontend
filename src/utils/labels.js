// Le backend parle en MAJUSCULES ; l'interface affiche du français lisible.
export const STATUTS_RESERVATION = {
  CONFIRMEE: 'Confirmée',
  EN_COURS: 'En cours',
  TERMINEE: 'Terminée',
  ANNULEE: 'Annulée',
};

export const STATUTS_MATERIEL = {
  DISPONIBLE: 'Disponible',
  INDISPONIBLE: 'Indisponible',
};

export const ETATS_RETOUR = {
  BON_ETAT: 'Bon état',
  ENDOMMAGE: 'Endommagé',
};

export function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function formatDate(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short' }).format(new Date(value));
}
