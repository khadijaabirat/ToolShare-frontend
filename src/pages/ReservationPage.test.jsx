import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ReservationPage from './ReservationPage.jsx';
import {
  getActiveMagasins,
  getCatalogueByMagasin,
  getMagasinById,
} from '../services/magasinService.js';
import { createReservation } from '../services/reservationService.js';
import { toDateTimeLocal } from '../utils/dates.js';

jest.mock('../services/magasinService.js', () => ({
  getActiveMagasins: jest.fn(),
  getCatalogueByMagasin: jest.fn(),
  getMagasinById: jest.fn(),
}));
jest.mock('../services/reservationService.js', () => ({
  createReservation: jest.fn(),
}));

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={['/client/reserver/mat1?magasinId=m1']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes>
          <Route path="/client/reserver/:materielId" element={<ReservationPage />} />
          <Route path="/client/reservations" element={<p>Liste des réservations</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function fillValidForm(user) {
  const storeSelect = await screen.findByLabelText('Magasin');
  await screen.findByRole('option', { name: 'Atelier Nord' });
  await user.selectOptions(storeSelect, 'm1');
  await screen.findByRole('option', { name: /Perceuse/ });
  await user.selectOptions(screen.getByLabelText('Matériel'), 'mat1');
  fireEvent.change(screen.getByLabelText(/Date et heure de début/), {
    target: { value: toDateTimeLocal(new Date(Date.now() + 24 * 3600 * 1000)) },
  });
}

beforeEach(() => {
  getActiveMagasins.mockResolvedValue([{ _id: 'm1', nom: 'Atelier Nord' }]);
  getMagasinById.mockResolvedValue({ _id: 'm1', nom: 'Atelier Nord' });
  getCatalogueByMagasin.mockResolvedValue([
    {
      _id: 'mat1',
      nom: 'Perceuse-visseuse',
      reference: 'P-1',
      categorie: 'Outillage',
      statut: 'DISPONIBLE',
    },
  ]);
  createReservation.mockReset();
});

test('refuse de continuer sans date de début', async () => {
  const user = userEvent.setup();
  renderPage();

  const storeSelect = await screen.findByLabelText('Magasin');
  await screen.findByRole('option', { name: 'Atelier Nord' });
  await user.selectOptions(storeSelect, 'm1');
  await screen.findByRole('option', { name: /Perceuse/ });
  await user.selectOptions(screen.getByLabelText('Matériel'), 'mat1');
  // Les champs ont l'attribut HTML "required" : on soumet le formulaire
  // directement pour tester la validation JavaScript du composant.
  fireEvent.submit(screen.getByRole('button', { name: 'Continuer' }).closest('form'));

  expect(
    screen.getByText(/Veuillez choisir un magasin, un matériel et une date de début/),
  ).toBeInTheDocument();
  expect(createReservation).not.toHaveBeenCalled();
});

test('affiche le conflit 409 renvoyé par l’API', async () => {
  createReservation.mockRejectedValue({
    response: { data: { message: 'ce matériel est déjà réservé' } },
  });
  const user = userEvent.setup();
  renderPage();

  await fillValidForm(user);
  await user.click(screen.getByRole('button', { name: 'Continuer' }));
  expect(await screen.findByText('Récapitulatif')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Confirmer la réservation' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('ce matériel est déjà réservé');
});

test('enregistre la réservation après confirmation puis redirige', async () => {
  createReservation.mockResolvedValue({ _id: 'r1' });
  const user = userEvent.setup();
  renderPage();

  await fillValidForm(user);
  await user.click(screen.getByRole('button', { name: 'Continuer' }));
  await user.click(await screen.findByRole('button', { name: 'Confirmer la réservation' }));

  expect(await screen.findByText('Liste des réservations')).toBeInTheDocument();
  // React Query transmet aussi un contexte en 2e argument : on vérifie le 1er.
  expect(createReservation.mock.calls[0][0]).toEqual(
    expect.objectContaining({
      magasinId: 'm1',
      materielId: 'mat1',
      dureeHeures: 1,
    }),
  );
});
