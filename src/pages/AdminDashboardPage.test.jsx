import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AdminDashboardPage from './AdminDashboardPage.jsx';
import { getAllMagasins } from '../services/magasinService.js';
import { getMaterials } from '../services/materielService.js';
import { getReservations } from '../services/reservationService.js';
import { getUsers } from '../services/userService.js';
import { ROLES } from '../utils/roles.js';

jest.mock('../services/magasinService.js', () => ({ getAllMagasins: jest.fn() }));
jest.mock('../services/materielService.js', () => ({ getMaterials: jest.fn() }));
jest.mock('../services/reservationService.js', () => ({ getReservations: jest.fn() }));
jest.mock('../services/userService.js', () => ({ getUsers: jest.fn() }));

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AdminDashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function expectStat(label, value) {
  const card = (await screen.findByText(label)).closest('.stat-card');
  expect(within(card).getByText(String(value))).toBeInTheDocument();
}

beforeEach(() => {
  getAllMagasins.mockResolvedValue([{ _id: 'm1' }, { _id: 'm2' }]);
  getUsers.mockResolvedValue([
    { _id: 'u1', role: ROLES.MANAGER },
    { _id: 'u2', role: ROLES.CLIENT },
    { _id: 'u3', role: ROLES.CLIENT },
  ]);
  getMaterials.mockResolvedValue([{ _id: 'mat1' }, { _id: 'mat2' }, { _id: 'mat3' }]);
  getReservations.mockResolvedValue([
    { statut: 'CONFIRMEE' },
    { statut: 'CONFIRMEE' },
    { statut: 'EN_COURS' },
    { statut: 'TERMINEE' },
    { statut: 'ANNULEE' },
  ]);
});

test('affiche les neuf indicateurs de supervision', async () => {
  renderPage();

  expect(await screen.findByText('Vue d’ensemble de la plateforme')).toBeInTheDocument();
  await expectStat('Magasins', 2);
  await expectStat('Utilisateurs', 3);
  await expectStat('Managers', 1);
  await expectStat('Matériels actifs', 3);
  await expectStat('Réservations', 5);
  await expectStat('Confirmées', 2);
  await expectStat('En cours', 1);
  await expectStat('Terminées', 1);
  await expectStat('Annulée', 1);
});

test('propose les accès de supervision', async () => {
  renderPage();

  expect(await screen.findByRole('link', { name: 'Superviser les réservations' })).toHaveAttribute(
    'href',
    '/admin/reservations',
  );
});
