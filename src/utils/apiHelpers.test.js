import { getId, getErrorMessage, normalizeUser } from './apiHelpers.js';

// Les "helpers" sont de petites fonctions pures : les tester est simple et rapide.
describe('getId', () => {
  test('accepte un identifiant déjà sous forme de texte', () => {
    expect(getId('abc123')).toBe('abc123');
  });

  test('lit "id" (réponse login) ou "_id" (listes MongoDB)', () => {
    expect(getId({ id: 'login-id' })).toBe('login-id');
    expect(getId({ _id: 'list-id' })).toBe('list-id');
  });

  test('ne plante pas si l’objet est vide', () => {
    expect(getId({})).toBeUndefined();
  });
});

describe('normalizeUser', () => {
  test('uniformise les champs attendus par l’interface', () => {
    expect(normalizeUser({ _id: 'u1', role: 'Utilisateur' })).toEqual({
      id: 'u1',
      nom: '',
      prenom: '',
      email: '',
      role: 'Utilisateur',
      magasinId: null,
      isActive: true,
    });
  });
});

describe('getErrorMessage', () => {
  test('récupère le message renvoyé par le backend', () => {
    const error = { response: { data: { message: 'ce matériel est déjà réservé' } } };
    expect(getErrorMessage(error)).toBe('ce matériel est déjà réservé');
  });

  test('utilise le texte de secours si le serveur est injoignable', () => {
    expect(getErrorMessage(undefined, 'Réseau indisponible')).toBe('Réseau indisponible');
  });
});
