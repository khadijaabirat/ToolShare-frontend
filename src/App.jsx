import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AuthProvider from './context/AuthProvider.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import AccessDeniedPage from './pages/AccessDeniedPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ClientHomePage from './pages/ClientHomePage.jsx';
import StoresPage from './pages/StoresPage.jsx';
import StoreDetailPage from './pages/StoreDetailPage.jsx';
import ReservationPage from './pages/ReservationPage.jsx';
import MyReservationsPage from './pages/MyReservationsPage.jsx';
import ReservationDetailPage from './pages/ReservationDetailPage.jsx';
import ManagerDashboardPage from './pages/ManagerDashboardPage.jsx';
import ManagerMaterialsPage from './pages/ManagerMaterialsPage.jsx';
import ManagerReservationsPage from './pages/ManagerReservationsPage.jsx';
import PlanningPage from './pages/PlanningPage.jsx';
import BackOfficeReservationDetailPage from './pages/BackOfficeReservationDetailPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AdminStoresPage from './pages/AdminStoresPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import AdminMaterialsPage from './pages/AdminMaterialsPage.jsx';
import AdminReservationsPage from './pages/AdminReservationsPage.jsx';
import { ROLES } from './utils/roles.js';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Routes publiques */}
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="acces-refuse" element={<AccessDeniedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Routes privées : cette première garde exige une connexion */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              {/* Chaque espace vérifie en plus le rôle, puis imbrique ses pages */}
              <Route
                path="client"
                element={<ProtectedRoute allowedRoles={[ROLES.CLIENT]} />}
              >
                <Route index element={<ClientHomePage />} />
                <Route path="magasins" element={<StoresPage />} />
                <Route path="magasins/:magasinId" element={<StoreDetailPage />} />
                <Route path="reserver/:materielId" element={<ReservationPage />} />
                <Route path="reservations" element={<MyReservationsPage />} />
                <Route path="reservations/:reservationId" element={<ReservationDetailPage />} />
              </Route>

              <Route
                path="manager"
                element={<ProtectedRoute allowedRoles={[ROLES.MANAGER]} />}
              >
                <Route index element={<ManagerDashboardPage />} />
                <Route path="materiels" element={<ManagerMaterialsPage />} />
                <Route path="reservations" element={<ManagerReservationsPage />} />
                <Route path="planning" element={<PlanningPage />} />
                <Route
                  path="reservations/:reservationId"
                  element={
                    <BackOfficeReservationDetailPage
                      backTo="/manager/reservations"
                      title="Détail de la réservation du magasin"
                    />
                  }
                />
              </Route>

              <Route
                path="admin"
                element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="magasins" element={<AdminStoresPage />} />
                <Route path="utilisateurs" element={<AdminUsersPage />} />
                <Route path="materiels" element={<AdminMaterialsPage />} />
                <Route path="reservations" element={<AdminReservationsPage />} />
                <Route path="planning" element={<PlanningPage />} />
                <Route
                  path="reservations/:reservationId"
                  element={
                    <BackOfficeReservationDetailPage
                      backTo="/admin/reservations"
                      title="Détail de la réservation"
                    />
                  }
                />
              </Route>
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
