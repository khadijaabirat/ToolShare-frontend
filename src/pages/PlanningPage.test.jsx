import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import PlanningPage from './PlanningPage.jsx';
import { getOverdueBorrowings, getPlanning } from '../services/reservationService.js';

jest.mock('../services/reservationService.js', () => ({
  getPlanning: jest.fn(),
  getOverdueBorrowings: jest.fn(),
}));

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <PlanningPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  const now = Date.now();
  getPlanning.mockResolvedValue([
    {
      _id: 'reservation-1',
      dateDebut: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      dateFin: new Date(now + 2 * 60 * 60 * 1000).toISOString(),
      statut: 'EN_COURS',
      materielId: { nom: 'Perceuse' },
      userId: { nom: 'Client Un' },
    },
    {
      _id: 'reservation-2',
      dateDebut: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
      dateFin: new Date(now + 28 * 60 * 60 * 1000).toISOString(),
      statut: 'CONFIRMEE',
      materielId: { nom: 'Scie circulaire' },
      userId: { nom: 'Client Deux' },
    },
  ]);
  getOverdueBorrowings.mockResolvedValue([
    {
      _id: 'reservation-3',
      dateFin: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
      statut: 'CONFIRMEE',
      materielId: { nom: 'Compresseur' },
      userId: { nom: 'Client Trois' },
      magasinId: { nom: 'Atelier Nord' },
    },
  ]);
});

test('affiche les barres du planning et les emprunts en retard', async () => {
  renderPage();

  expect(await screen.findByText('Planning des réservations')).toBeInTheDocument();
  expect(await screen.findByText('Perceuse')).toBeInTheDocument();
  expect(screen.getByText('Scie circulaire')).toBeInTheDocument();
  expect(screen.getByText('En cours')).toBeInTheDocument();
  expect(screen.getAllByText('Confirmée').length).toBeGreaterThanOrEqual(2);

  expect(await screen.findByText('Compresseur')).toBeInTheDocument();
  expect(screen.getByText(/Retard constaté/)).toBeInTheDocument();
  expect(screen.getByText(/Client Trois/)).toBeInTheDocument();
});
