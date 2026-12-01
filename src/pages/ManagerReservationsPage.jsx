import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Feedback from '../components/Feedback.jsx';
import ManagerReservationActions from '../components/ManagerReservationActions.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getReservations } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import {
  resetManagerFilters,
  selectManagerFilters,
  setManagerSearch,
  setManagerStatut,
} from '../store/reservationFiltersSlice.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { formatDateTime, STATUTS_RESERVATION } from '../utils/labels.js';

function displayName(value) {
  if (!value) return '—';
  return typeof value === 'object' ? value.nom ?? value.reference ?? '—' : value;
}

export default function ManagerReservationsPage() {
  const dispatch = useDispatch();
  const { statut, search } = useSelector(selectManagerFilters);

  const reservationsQuery = useQuery({
    queryKey: queryKeys.reservations({ statut }),
    queryFn: () => getReservations(statut ? { statut } : {}),
  });

  const visibleReservations = useMemo(() => {
    const terme = search.trim().toLowerCase();
    const reservations = reservationsQuery.data ?? [];
    if (!terme) return reservations;
    return reservations.filter((item) =>
      `${displayName(item.userId)} ${displayName(item.materielId)}`
        .toLowerCase()
        .includes(terme),
    );
  }, [reservationsQuery.data, search]);

  return (
    <section className="card">
      <p className="eyebrow">Espace Manager</p>
      <h1>Réservations de votre magasin</h1>

      <div className="filters">
        <div>
          <label htmlFor="manager-status-filter">Statut</label>
          <select
            id="manager-status-filter"
            className="search-input"
            value={statut}
            onChange={(event) => dispatch(setManagerStatut(event.target.value))}
          >
            <option value="">Tous les statuts</option>
            {Object.entries(STATUTS_RESERVATION).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="manager-reservation-search">Rechercher</label>
          <input
            id="manager-reservation-search"
            type="search"
            className="search-input"
            value={search}
            onChange={(event) => dispatch(setManagerSearch(event.target.value))}
            placeholder="Client ou matériel…"
          />
        </div>
        <div className="filter-actions">
          <button
            type="button"
            className="button button-ghost button-small"
            onClick={() => dispatch(resetManagerFilters())}
          >
            Réinitialiser les filtres
          </button>
        </div>
      </div>

      {reservationsQuery.isPending && (
        <Feedback variant="loading" title="Chargement des réservations…" />
      )}
      {reservationsQuery.isError && (
        <Feedback variant="error" title="Impossible de charger les réservations.">
          {getErrorMessage(reservationsQuery.error)}
        </Feedback>
      )}
      {!reservationsQuery.isPending &&
        !reservationsQuery.isError &&
        visibleReservations.length === 0 && (
          <Feedback variant="empty" title="Aucune réservation à traiter." />
        )}

      <div className="reservation-list">
        {visibleReservations.map((reservation) => (
          <article className="reservation-card" key={getId(reservation)}>
            <div className="item-card-header">
              <h2>{displayName(reservation.materielId)}</h2>
              <StatusBadge value={reservation.statut} />
            </div>
            <p>Client : {displayName(reservation.userId)}</p>
            <p>Début : {formatDateTime(reservation.dateDebut)}</p>
            <p>Fin prévue : {formatDateTime(reservation.dateFin)}</p>
            <div className="form-actions">
              <Link
                className="button button-ghost button-small"
                to={`/manager/reservations/${getId(reservation)}`}
              >
                Détail
              </Link>
              <ManagerReservationActions reservation={reservation} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
