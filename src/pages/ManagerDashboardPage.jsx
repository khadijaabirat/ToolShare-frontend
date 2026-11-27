import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Feedback from '../components/Feedback.jsx';
import { getMaterials } from '../services/materielService.js';
import { getReservations } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getErrorMessage } from '../utils/apiHelpers.js';

export default function ManagerDashboardPage() {
  const materialsQuery = useQuery({
    queryKey: queryKeys.materials(true),
    queryFn: () => getMaterials(true),
  });
  const reservationsQuery = useQuery({
    queryKey: queryKeys.reservations({}),
    queryFn: () => getReservations(),
  });

  // Les chiffres sont dérivés des données : useMemo évite de les recalculer
  // à chaque rendu quand aucune donnée n'a changé.
  const stats = useMemo(() => {
    const materiaux = materialsQuery.data ?? [];
    const reservations = reservationsQuery.data ?? [];
    return [
      { label: 'Matériels actifs', value: materiaux.length },
      {
        label: 'Disponibles',
        value: materiaux.filter((item) => item.statut === 'DISPONIBLE').length,
      },
      {
        label: 'Indisponibles',
        value: materiaux.filter((item) => item.statut === 'INDISPONIBLE').length,
      },
      {
        label: 'Réservations confirmées',
        value: reservations.filter((item) => item.statut === 'CONFIRMEE').length,
      },
      {
        label: 'Emprunts en cours',
        value: reservations.filter((item) => item.statut === 'EN_COURS').length,
      },
      {
        label: 'Retours à traiter',
        value: reservations.filter(
          (item) => item.statut === 'EN_COURS' && new Date(item.dateFin) < new Date(),
        ).length,
      },
    ];
  }, [materialsQuery.data, reservationsQuery.data]);

  const isLoading = materialsQuery.isPending || reservationsQuery.isPending;
  const isError = materialsQuery.isError || reservationsQuery.isError;

  return (
    <section className="card">
      <p className="eyebrow">Espace Manager</p>
      <h1>Tableau de bord de votre magasin</h1>

      {isLoading && <Feedback variant="loading" title="Chargement du tableau de bord…" />}
      {isError && (
        <Feedback variant="error" title="Impossible de charger le tableau de bord.">
          {getErrorMessage(materialsQuery.error ?? reservationsQuery.error)}
        </Feedback>
      )}

      {!isLoading && !isError && (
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
            <Link className="button button-ghost" to="/manager/materiels">
              Gérer le matériel
            </Link>
            <Link className="button button-primary" to="/manager/reservations">
              Traiter les réservations
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
