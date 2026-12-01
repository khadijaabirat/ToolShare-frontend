// Des clés stables pour le cache React Query.
// Quand on modifie une donnée, on invalide sa clé pour rafraîchir l'écran.
export const queryKeys = {
  magasins: ['magasins'],
  allMagasins: ['magasins', 'all'],
  users: ['users'],
  magasin: (id) => ['magasin', id],
  catalogue: (magasinId) => ['catalogue', magasinId],
  materials: (isActive) => ['materials', isActive],
  allReservations: ['reservations'],
  mesReservations: ['reservations', 'my'],
  reservations: (filters) => ['reservations', filters],
  reservation: (id) => ['reservations', 'detail', id],
  planning: (filters) => ['reservations', 'planning', filters],
  overdue: ['borrowings', 'overdue'],
};
