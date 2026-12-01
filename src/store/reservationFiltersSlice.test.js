import { configureStore } from '@reduxjs/toolkit';
import reducer, {
  selectAdminFilters,
  selectManagerFilters,
  setAdminMagasinId,
  setAdminSearch,
  setAdminStatut,
  setManagerSearch,
  setManagerStatut,
  resetManagerFilters,
} from './reservationFiltersSlice.js';

function makeStore() {
  return configureStore({ reducer: { reservationFilters: reducer } });
}

test('les filtres manager sont stockés dans le store global', () => {
  const store = makeStore();

  store.dispatch(setManagerStatut('EN_COURS'));
  store.dispatch(setManagerSearch('perceuse'));

  expect(selectManagerFilters(store.getState())).toEqual({
    statut: 'EN_COURS',
    magasinId: '',
    search: 'perceuse',
  });
});

test('les filtres admin sont indépendants des filtres manager', () => {
  const store = makeStore();

  store.dispatch(setAdminStatut('CONFIRMEE'));
  store.dispatch(setAdminMagasinId('magasin-1'));
  store.dispatch(setAdminSearch('atelier'));

  expect(selectAdminFilters(store.getState())).toEqual({
    statut: 'CONFIRMEE',
    magasinId: 'magasin-1',
    search: 'atelier',
  });
  expect(selectManagerFilters(store.getState()).statut).toBe('');
});

test('resetManagerFilters remet les valeurs par défaut', () => {
  const store = makeStore();

  store.dispatch(setManagerStatut('TERMINEE'));
  store.dispatch(setManagerSearch('scie'));
  store.dispatch(resetManagerFilters());

  expect(selectManagerFilters(store.getState())).toEqual({
    statut: '',
    magasinId: '',
    search: '',
  });
});
