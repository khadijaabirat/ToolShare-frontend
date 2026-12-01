'use strict';

const { afterEach, test, describe } = require('node:test');
const assert = require('node:assert/strict');

const repository = require('../../src/repositories/reservationRepository');
const service = require('../../src/services/reservationService');

const original = {
  getReservationDetails: repository.getReservationDetails,
  getOverdueReservations: repository.getOverdueReservations,
  getPlanning: repository.getPlanning,
};

function restore() {
  repository.getReservationDetails = original.getReservationDetails;
  repository.getOverdueReservations = original.getOverdueReservations;
  repository.getPlanning = original.getPlanning;
}

function reservation(overrides = {}) {
  return {
    _id: '507f1f77bcf86cd799439099',
    userId: { _id: '507f1f77bcf86cd799439001', nom: 'Client' },
    magasinId: { _id: '507f1f77bcf86cd799439011', nom: 'Atelier Nord' },
    materielId: { _id: '507f1f77bcf86cd799439021', nom: 'Perceuse' },
    dateDebut: '2026-01-01T10:00:00.000Z',
    dateFin: '2026-01-01T12:00:00.000Z',
    statut: 'CONFIRMEE',
    ...overrides,
  };
}

describe('reservationService — détail, retards et planning', () => {
  afterEach(restore);

  test('le client propriétaire obtient le détail et le retard calculé', async () => {
    repository.getReservationDetails = async () => reservation();

    const result = await service.getReservationById('id', {
      id: '507f1f77bcf86cd799439001',
      role: 'Utilisateur',
    });

    assert.equal(result.enRetard, true);
    assert.equal(result.materielId.nom, 'Perceuse');
  });

  test('le client ne peut pas lire la réservation d’un autre', async () => {
    repository.getReservationDetails = async () => reservation();

    await assert.rejects(
      service.getReservationById('id', { id: '507f1f77bcf86cd799439999', role: 'Utilisateur' }),
      (error) => error.statusCode === 403,
    );
  });

  test('le gestionnaire est limité à son magasin', async () => {
    repository.getReservationDetails = async () => reservation();

    await assert.rejects(
      service.getReservationById('id', {
        id: '507f1f77bcf86cd799439002',
        role: 'Gestionnaire',
        magasinId: '507f1f77bcf86cd799439012',
      }),
      (error) => error.statusCode === 403,
    );

    const result = await service.getReservationById('id', {
      id: '507f1f77bcf86cd799439002',
      role: 'Gestionnaire',
      magasinId: '507f1f77bcf86cd799439011',
    });
    assert.equal(result.enRetard, true);
  });

  test('l’admin voit toutes les réservations', async () => {
    repository.getReservationDetails = async () => reservation({ statut: 'TERMINEE' });

    const result = await service.getReservationById('id', { id: 'admin', role: 'Admin' });
    assert.equal(result.enRetard, false);
  });

  test('la liste des retards filtre sur le magasin du gestionnaire', async () => {
    let receivedFilter;
    repository.getOverdueReservations = async (filter) => {
      receivedFilter = filter;
      return [reservation()];
    };

    const result = await service.getOverdueReservations({
      role: 'Gestionnaire',
      magasinId: '507f1f77bcf86cd799439011',
    });

    assert.deepEqual(receivedFilter, { magasinId: '507f1f77bcf86cd799439011' });
    assert.equal(result[0].enRetard, true);
  });

  test('le planning rejette une date invalide', async () => {
    await assert.rejects(
      service.getPlanning({ role: 'Admin' }, { from: 'pas-une-date' }),
      (error) => error.statusCode === 400,
    );
  });

  test('le planning d’un gestionnaire ajoute son périmètre magasin', async () => {
    let receivedQuery;
    repository.getPlanning = async (query) => {
      receivedQuery = query;
      return [];
    };

    await service.getPlanning(
      { role: 'Gestionnaire', magasinId: '507f1f77bcf86cd799439011' },
      { from: '2026-01-01', to: '2026-01-31', statut: 'CONFIRMEE' },
    );

    assert.equal(receivedQuery.magasinId, '507f1f77bcf86cd799439011');
    assert.equal(receivedQuery.statut, 'CONFIRMEE');
    assert.ok(receivedQuery.dateFin.$gt instanceof Date);
    assert.ok(receivedQuery.dateDebut.$lt instanceof Date);
  });
});
