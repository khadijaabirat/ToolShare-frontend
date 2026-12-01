import { createSlice } from '@reduxjs/toolkit';

const DEFAULT_FILTERS = { statut: '', magasinId: '', search: '' };

/**
 * Filtres partagés entre les écrans de back-office.
 * Redux Toolkit gère ici un état global léger ; TanStack Query reste
 * responsable du cache des données distantes.
 */
const initialState = {
  manager: { ...DEFAULT_FILTERS },
  admin: { ...DEFAULT_FILTERS },
};

const reservationFiltersSlice = createSlice({
  name: 'reservationFilters',
  initialState,
  reducers: {
    setManagerStatut(state, action) {
      state.manager.statut = action.payload;
    },
    setManagerSearch(state, action) {
      state.manager.search = action.payload;
    },
    resetManagerFilters(state) {
      state.manager = { ...DEFAULT_FILTERS };
    },
    setAdminStatut(state, action) {
      state.admin.statut = action.payload;
    },
    setAdminMagasinId(state, action) {
      state.admin.magasinId = action.payload;
    },
    setAdminSearch(state, action) {
      state.admin.search = action.payload;
    },
    resetAdminFilters(state) {
      state.admin = { ...DEFAULT_FILTERS };
    },
  },
});

export const {
  setManagerStatut,
  setManagerSearch,
  resetManagerFilters,
  setAdminStatut,
  setAdminMagasinId,
  setAdminSearch,
  resetAdminFilters,
} = reservationFiltersSlice.actions;

export const selectManagerFilters = (state) => state.reservationFilters.manager;
export const selectAdminFilters = (state) => state.reservationFilters.admin;

export default reservationFiltersSlice.reducer;
