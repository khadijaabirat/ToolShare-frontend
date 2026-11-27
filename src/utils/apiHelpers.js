export function getId(item) {
  if (typeof item === 'string') return item;
  return item?.id ?? item?._id;
}

// Le backend n'est pas homogène : login/profile renvoient "id", les listes "_id".
// Cette fonction garantit un identifiant unique côté frontend.
export function normalizeUser(user = {}) {
  return {
    id: getId(user),
    nom: user.nom ?? '',
    prenom: user.prenom ?? '',
    email: user.email ?? '',
    role: user.role,
    magasinId: user.magasinId ?? null,
    isActive: user.isActive ?? true,
  };
}

// Toutes les erreurs du backend ont un champ "message". On le récupère,
// avec un texte de secours si le serveur est injoignable.
export function getErrorMessage(error, fallback = 'Une erreur est survenue.') {
  return error?.response?.data?.message || fallback;
}
