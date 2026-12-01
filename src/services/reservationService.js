import api from './api.js';

// userId est ajouté par le backend à partir du token : on ne l'envoie pas.
export async function createReservation(payload) {
  const { data } = await api.post('/reservations', payload);
  return data.data;
}

export async function getMyReservations() {
  const { data } = await api.get('/reservations/my');
  return data.data;
}

export async function cancelReservation(id) {
  const { data } = await api.delete(`/reservations/${id}`);
  return data.data;
}

// Réservations d'un magasin (Admin / Gestionnaire).
export async function getReservations(filters = {}) {
  const { data } = await api.get('/reservations', { params: filters });
  return data.data;
}

export async function getReservationById(id) {
  const { data } = await api.get(`/reservations/${id}`);
  return data.data;
}

// Données du planning / Gantt (Admin / Gestionnaire).
export async function getPlanning(filters = {}) {
  const { data } = await api.get('/reservations/planning', { params: filters });
  return data.data;
}

// Emprunts dont la date de fin prévue est dépassée.
export async function getOverdueBorrowings() {
  const { data } = await api.get('/borrowings/overdue');
  return data.data;
}

export async function handoverReservation(id) {
  const { data } = await api.post(`/reservations/${id}/handover`);
  return data.data;
}

export async function returnReservation(id, etatRetour, retardConstate = false) {
  const { data } = await api.post(`/reservations/${id}/return`, {
    etatRetour,
    retardConstate,
  });
  return data.data;
}
