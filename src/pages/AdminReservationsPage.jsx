import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Feedback from '../components/Feedback.jsx';
import ManagerReservationActions from '../components/ManagerReservationActions.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getAllMagasins } from '../services/magasinService.js';
import { getReservations } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import {
  resetAdminFilters,
  selectAdminFilters,
  setAdminMagasinId,
  setAdminStatut,
} from '../store/reservationFiltersSlice.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { formatDateTime, STATUTS_RESERVATION } from '../utils/labels.js';

function displayName(value) {
  if (!value) return '—';
  return typeof value === 'object' ? value.nom ?? value.reference ?? '—' : value;
}

export default function AdminReservationsPage() {
  const dispatch = useDispatch();
  const { statut, magasinId } = useSelector(selectAdminFilters);

  const filters = {
    ...(statut ? { statut } : {}),
    ...(magasinId ? { magasinId } : {}),
  };

  const reservationsQuery = useQuery({
    queryKey: queryKeys.reservations(filters),
    queryFn: () => getReservations(filters),
  });
  const magasinsQuery = useQuery({ queryKey: queryKeys.allMagasins, queryFn: getAllMagasins });

  const reservations = useMemo(
    () =>
      [...(reservationsQuery.data ?? [])].sort(
        (a, b) => new Date(b.dateDebut) - new Date(a.dateDebut),
      ),
    [reservationsQuery.data],
  );

  return (
    <section className="card">
      <p className="eyebrow">Administration</p>
      <h1>Supervision des réservations</h1>

      <div className="filters">
        <div>
          <label htmlFor="admin-status-filter">Statut</label>
          <select
            id="admin-status-filter"
            className="search-input"
            value={statut}
            onChange={(event) => dispatch(setAdminStatut(event.target.value))}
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
          <label htmlFor="admin-store-filter">Magasin</label>
          <select
            id="admin-store-filter"
            className="search-input"
            value={magasinId}
            onChange={(event) => dispatch(setAdminMagasinId(event.target.value))}
          >
            <option value="">Tous les magasins</option>
            {(magasinsQuery.data ?? []).map((magasin) => (
              <option key={getId(magasin)} value={getId(magasin)}>
                {magasin.nom}
              </option>
            ))}
          </select>
        </div>
        <div className="filter-actions">
          <button
            type="button"
            className="button button-ghost button-small"
            onClick={() => dispatch(resetAdminFilters())}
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
      {!reservationsQuery.isPending && !reservationsQuery.isError && reservations.length === 0 && (
        <Feedback variant="empty" title="Aucune réservation à afficher." />
      )}

      <div className="reservation-list">
        {reservations.map((reservation) => (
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
                to={`/admin/reservations/${getId(reservation)}`}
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
