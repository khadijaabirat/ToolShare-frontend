import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Feedback from '../components/Feedback.jsx';
import { getAllMagasins } from '../services/magasinService.js';
import { getMaterials } from '../services/materielService.js';
import { getReservations } from '../services/reservationService.js';
import { getUsers } from '../services/userService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getErrorMessage } from '../utils/apiHelpers.js';
import { ROLES } from '../utils/roles.js';
import { STATUTS_RESERVATION } from '../utils/labels.js';

export default function AdminDashboardPage() {
  const magasinsQuery = useQuery({ queryKey: queryKeys.allMagasins, queryFn: getAllMagasins });
  const usersQuery = useQuery({ queryKey: queryKeys.users, queryFn: getUsers });
  const materialsQuery = useQuery({
    queryKey: queryKeys.materials(true),
    queryFn: () => getMaterials(true),
  });
  const reservationsQuery = useQuery({
    queryKey: queryKeys.reservations({}),
    queryFn: () => getReservations(),
  });

  const stats = useMemo(() => {
    const reservations = reservationsQuery.data ?? [];
    return [
      { label: 'Magasins', value: (magasinsQuery.data ?? []).length },
      { label: 'Utilisateurs', value: (usersQuery.data ?? []).length },
      {
        label: 'Managers',
        value: (usersQuery.data ?? []).filter((user) => user.role === ROLES.MANAGER).length,
      },
      { label: 'Matériels actifs', value: (materialsQuery.data ?? []).length },
      { label: 'Réservations', value: reservations.length },
      {
        label: 'Confirmées',
        value: reservations.filter((item) => item.statut === 'CONFIRMEE').length,
      },
      {
        label: 'En cours',
        value: reservations.filter((item) => item.statut === 'EN_COURS').length,
      },
      {
        label: 'Terminées',
        value: reservations.filter((item) => item.statut === 'TERMINEE').length,
      },
      {
        label: STATUTS_RESERVATION.ANNULEE,
        value: reservations.filter((item) => item.statut === 'ANNULEE').length,
      },
    ];
  }, [
    magasinsQuery.data,
    usersQuery.data,
    materialsQuery.data,
    reservationsQuery.data,
  ]);

  const queries = [magasinsQuery, usersQuery, materialsQuery, reservationsQuery];
  const isLoading = queries.some((query) => query.isPending);
  const failingQuery = queries.find((query) => query.isError);

  return (
    <section className="card">
      <p className="eyebrow">Administration</p>
      <h1>Vue d’ensemble de la plateforme</h1>

      {isLoading && <Feedback variant="loading" title="Chargement des données…" />}
      {failingQuery && (
        <Feedback variant="error" title="Impossible de charger certaines données.">
          {getErrorMessage(failingQuery.error)}
        </Feedback>
      )}

      {!isLoading && !failingQuery && (
        <>
          <div className="stats-grid">
            {stats.map((stat) => (
              <article className="stat-card" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </article>
            ))}
          </div>

          <div className="form-actions">
            <Link className="button button-ghost" to="/admin/magasins">
              Gérer les magasins
            </Link>
            <Link className="button button-ghost" to="/admin/utilisateurs">
              Gérer les utilisateurs
            </Link>
            <Link className="button button-primary" to="/admin/reservations">
              Superviser les réservations
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
