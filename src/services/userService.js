import api from './api.js';
import { ROLES } from '../utils/roles.js';

export async function getUsers() {
  const { data } = await api.get('/users');
  return data.data;
}

export async function createUser(payload) {
  const { data } = await api.post('/users', payload);
  return data.data;
}

export async function deactivateUser(id) {
  const { data } = await api.patch(`/users/${id}/deactivate`);
  return data.data;
}

// Les gestionnaires sont les seuls comptes à pouvoir être affectés à un magasin.
export async function getManagers() {
  const users = await getUsers();
  return users.filter((user) => user.role === ROLES.MANAGER && user.isActive);
}
