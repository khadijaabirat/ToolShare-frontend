export function getId(item) {
  if (typeof item === 'string') return item;
  return item?.id ?? item?._id;
}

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

 export function getErrorMessage(error, fallback = 'Une erreur est survenue.') {
  return error?.response?.data?.message || fallback;
}
