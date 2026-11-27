import { addHours, toDateTimeLocal } from './dates.js';

describe('toDateTimeLocal', () => {
  test('produit le format attendu par <input type="datetime-local">', () => {
    const value = toDateTimeLocal(new Date(2026, 5, 15, 9, 30));
    expect(value).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(value).toBe('2026-06-15T09:30');
  });
});

describe('addHours', () => {
  test('calcule la date de fin affichée dans le récapitulatif', () => {
    const fin = addHours('2026-06-15T10:00', 2);
    expect(fin).toEqual(new Date(2026, 5, 15, 12, 0));
  });

  test('renvoie null pour une date invalide', () => {
    expect(addHours('pas-une-date', 2)).toBeNull();
  });
});
