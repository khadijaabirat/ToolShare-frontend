import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import { useAuth } from '../context/authContext.js';
import { ROLES } from '../utils/roles.js';

// On simule le contexte d'authentification plutôt que de faire un vrai login.
jest.mock('../context/authContext.js', () => ({
  useAuth: jest.fn(),
}));

function renderGuard() {
  return render(
    <MemoryRouter
      initialEntries={['/client/magasins']}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Routes>
        <Route path="/login" element={<p>Page connexion</p>} />
        <Route path="/acces-refuse" element={<p>Accès refusé</p>} />
        <Route element={<ProtectedRoute allowedRoles={[ROLES.CLIENT]} />}>
          <Route path="/client/magasins" element={<p>Espace client</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  useAuth.mockReset();
});

test('redirige vers le login quand personne n’est connecté', () => {
  useAuth.mockReturnValue({
    user: null,
    status: 'unauthenticated',
    isAuthenticated: false,
  });

  renderGuard();

  expect(screen.getByText('Page connexion')).toBeInTheDocument();
});

test('redirige vers « Accès refusé » pour un mauvais rôle', () => {
  useAuth.mockReturnValue({
    user: { role: ROLES.MANAGER },
    status: 'authenticated',
    isAuthenticated: true,
  });

  renderGuard();

  expect(screen.getByText('Accès refusé')).toBeInTheDocument();
});

test('affiche la page demandée pour le bon rôle', () => {
  useAuth.mockReturnValue({
    user: { role: ROLES.CLIENT },
    status: 'authenticated',
    isAuthenticated: true,
  });

  renderGuard();

  expect(screen.getByText('Espace client')).toBeInTheDocument();
});

test('attend la fin de la vérification de session', () => {
  useAuth.mockReturnValue({
    user: null,
    status: 'loading',
    isAuthenticated: false,
  });

  renderGuard();

  expect(screen.getByText(/Vérification de la session/)).toBeInTheDocument();
});
