import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CancelReservationButton from './CancelReservationButton.jsx';
import { cancelReservation } from '../services/reservationService.js';

jest.mock('../services/reservationService.js', () => ({ cancelReservation: jest.fn() }));

function renderButton(props) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <CancelReservationButton {...props} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  cancelReservation.mockReset();
});

test('annule une réservation confirmée dont le début est dans le futur', async () => {
  cancelReservation.mockResolvedValue({ statut: 'ANNULEE' });
  const user = userEvent.setup();
  renderButton({
    reservationId: 'r1',
    statut: 'CONFIRMEE',
    dateDebut: new Date(Date.now() + 3600 * 1000).toISOString(),
  });

  await user.click(screen.getByRole('button', { name: 'Annuler la réservation' }));

  expect(cancelReservation).toHaveBeenCalledWith('r1');
});

test('n’affiche pas le bouton pour une réservation déjà commencée', () => {
  renderButton({
    reservationId: 'r2',
    statut: 'CONFIRMEE',
    dateDebut: new Date(Date.now() - 3600 * 1000).toISOString(),
  });
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('n’affiche pas le bouton pour une réservation en cours', () => {
  renderButton({
    reservationId: 'r3',
    statut: 'EN_COURS',
    dateDebut: new Date(Date.now() + 3600 * 1000).toISOString(),
  });
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});
