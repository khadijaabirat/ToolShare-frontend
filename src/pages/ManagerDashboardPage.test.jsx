import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ManagerDashboardPage from './ManagerDashboardPage.jsx';
import { getMaterials } from '../services/materielService.js';
import { getReservations } from '../services/reservationService.js';

jest.mock('../services/materielService.js', () => ({ getMaterials: jest.fn() }));
jest.mock('../services/reservationService.js', () => ({ getReservations: jest.fn() }));

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ManagerDashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function expectStat(label, value) {
  const card = (await screen.findByText(label)).closest('.stat-card');
  expect(within(card).getByText(String(value))).toBeInTheDocument();
}

beforeEach(() => {
  getMaterials.mockResolvedValue([
    { _id: 'mat1', statut: 'DISPONIBLE' },
    { _id: 'mat2', statut: 'DISPONIBLE' },
    { _id: 'mat3', statut: 'INDISPONIBLE' },
  ]);
  getReservations.mockResolvedValue([
    { statut: 'CONFIRMEE' },
    { statut: 'CONFIRMEE' },
    {
      statut: 'EN_COURS',
      dateFin: new Date(Date.now() - 3600 * 1000).toISOString(),
    },
    {
      statut: 'EN_COURS',
      dateFin: new Date(Date.now() + 3600 * 1000).toISOString(),
    },
  ]);
});

test('affiche les indicateurs du magasin et les retards à traiter', async () => {
  renderPage();

  expect(await screen.findByText('Tableau de bord de votre magasin')).toBeInTheDocument();
  await expectStat('Matériels actifs', 3);
  await expectStat('Disponibles', 2);
  await expectStat('Indisponibles', 1);
  await expectStat('Réservations confirmées', 2);
  await expectStat('Emprunts en cours', 2);
  await expectStat('Retours à traiter', 1);
});

test('donne accès à la gestion du matériel et aux réservations', async () => {
  renderPage();

  expect(await screen.findByRole('link', { name: 'Gérer le matériel' })).toHaveAttribute(
    'href',
    '/manager/materiels',
  );
  expect(screen.getByRole('link', { name: 'Traiter les réservations' })).toHaveAttribute(
    'href',
    '/manager/reservations',
  );
});
