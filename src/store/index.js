import { configureStore } from '@reduxjs/toolkit';
import reservationFiltersReducer from './reservationFiltersSlice.js';

export const store = configureStore({
  reducer: {
    reservationFilters: reservationFiltersReducer,
  },
});
