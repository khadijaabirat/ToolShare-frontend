import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import StoresPage from './StoresPage.jsx';
import { getActiveMagasins } from '../services/magasinService.js';

// On remplace l'appel réseau par une fonction contrôlée par le test.
jest.mock('../services/magasinService.js', () => ({
  getActiveMagasins: jest.fn(),
}));

const magasins = [
  { _id: 'm1', nom: 'Atelier Nord', adresse: '12 rue de Paris', site: 'Lyon' },
  { _id: 'm2', nom: 'Dépôt Sud', adresse: '8 avenue du Port', site: 'Marseille' },
];

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <StoresPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  getActiveMagasins.mockReset();
});

test('affiche un état de chargement pendant l’appel API', () => {
  // Une promesse qui ne se résout jamais : la query reste en cours.
  getActiveMagasins.mockReturnValue(new Promise(() => {}));

  renderPage();

  expect(screen.getByRole('status')).toHaveTextContent('Chargement des magasins');
});

test('affiche les magasins renvoyés par l’API', async () => {
  getActiveMagasins.mockResolvedValue(magasins);

  renderPage();

  expect(await screen.findByText('Atelier Nord')).toBeInTheDocument();
  expect(screen.getByText('Dépôt Sud')).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Voir le matériel' })).toHaveLength(2);
});

test('filtre les magasins selon la recherche', async () => {
  getActiveMagasins.mockResolvedValue(magasins);
  const user = userEvent.setup();

  renderPage();
  await screen.findByText('Atelier Nord');
  await user.type(screen.getByLabelText(/Rechercher un magasin/i), 'Marseille');

  expect(screen.queryByText('Atelier Nord')).not.toBeInTheDocument();
  expect(screen.getByText('Dépôt Sud')).toBeInTheDocument();
});

test('affiche le message d’erreur et permet de réessayer', async () => {
  getActiveMagasins.mockRejectedValue({
    response: { data: { message: 'API indisponible' } },
  });
  const user = userEvent.setup();

  renderPage();
  expect(await screen.findByRole('alert')).toHaveTextContent('API indisponible');

  getActiveMagasins.mockResolvedValueOnce(magasins);
  await user.click(screen.getByRole('button', { name: 'Réessayer' }));
  expect(await screen.findByText('Atelier Nord')).toBeInTheDocument();
});
