// Les valeurs exactes renvoyées par le backend (attention à la casse).
export const ROLES = {
  ADMIN: 'Admin',
  MANAGER: 'Gestionnaire',
  CLIENT: 'Utilisateur',
};

// Après la connexion, chaque rôle est redirigé vers son espace.
export function homeForRole(role) {
  switch (role) {
    case ROLES.ADMIN:
      return '/admin';
    case ROLES.MANAGER:
      return '/manager';
    case ROLES.CLIENT:
      return '/client';
    default:
      return '/acces-refuse';
  }
}
