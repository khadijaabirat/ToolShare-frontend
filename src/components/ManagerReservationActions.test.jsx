import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ManagerReservationActions from './ManagerReservationActions.jsx';
import {
  handoverReservation,
  returnReservation,
} from '../services/reservationService.js';

jest.mock('../services/reservationService.js', () => ({
  handoverReservation: jest.fn(),
  returnReservation: jest.fn(),
}));

function renderActions(reservation) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <ManagerReservationActions reservation={reservation} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  handoverReservation.mockReset();
  returnReservation.mockReset();
});

test('enregistre la remise d’une réservation confirmée', async () => {
  handoverReservation.mockResolvedValue({ statut: 'EN_COURS' });
  const user = userEvent.setup();

  renderActions({ id: 'r1', statut: 'CONFIRMEE', magasinId: { _id: 'm1' } });
  await user.click(screen.getByRole('button', { name: 'Enregistrer la remise' }));

  expect(handoverReservation).toHaveBeenCalledWith('r1');
});

test('enregistre le retour avec l’état choisi', async () => {
  returnReservation.mockResolvedValue({ statut: 'TERMINEE' });
  const user = userEvent.setup();

  renderActions({ id: 'r2', statut: 'EN_COURS', magasinId: { _id: 'm1' } });
  await user.selectOptions(screen.getByLabelText('État au retour'), 'ENDOMMAGE');
  await user.click(screen.getByRole('button', { name: 'Enregistrer le retour' }));

  expect(returnReservation).toHaveBeenCalledWith('r2', 'ENDOMMAGE', false);
});

test('détecte automatiquement un retard et l’envoie avec le retour', async () => {
  returnReservation.mockResolvedValue({ statut: 'TERMINEE' });
  const user = userEvent.setup();
  const dateFin = new Date(Date.now() - 3600 * 1000).toISOString();

  renderActions({
    id: 'r4',
    statut: 'EN_COURS',
    dateFin,
    magasinId: { _id: 'm1' },
  });

  expect(screen.getByLabelText(/Retard constaté/)).toBeChecked();
  await user.click(screen.getByRole('button', { name: 'Enregistrer le retour' }));

  expect(returnReservation).toHaveBeenCalledWith('r4', 'BON_ETAT', true);
});

test('n’affiche aucune action sur une réservation terminée', () => {
  renderActions({ id: 'r3', statut: 'TERMINEE', magasinId: { _id: 'm1' } });
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
