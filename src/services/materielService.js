import api from './api.js';

export async function getMaterials(isActive = true) {
  const { data } = await api.get('/materials', { params: { isActive } });
  return data.data;
}

export async function createMaterial(payload) {
  const { data } = await api.post('/materials', payload);
  return data.data;
}

export async function updateMaterial(id, payload) {
  const { data } = await api.put(`/materials/${id}`, payload);
  return data.data;
}

export async function toggleMaterialActivation(id, isActive) {
  const { data } = await api.patch(`/materials/${id}/activation`, { isActive });
  return data.data;
}
