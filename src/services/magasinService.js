import api from './api.js';

// Les réponses du backend ont la forme { success: true, data: ... }.
// On ne garde que "data" : les composants reçoivent directement les objets.
export async function getActiveMagasins() {
  const { data } = await api.get('/magasin/active');
  return data.data;
}

export async function getMagasinById(id) {
  const { data } = await api.get(`/magasin/${id}`);
  return data.data;
}

// Nouvelle route publique ajoutée au backend pour le catalogue client.
export async function getCatalogueByMagasin(magasinId) {
  const { data } = await api.get(`/magasin/${magasinId}/materials`);
  return data.data;
}
