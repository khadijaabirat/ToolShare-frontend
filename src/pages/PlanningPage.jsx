import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Feedback from '../components/Feedback.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getOverdueBorrowings, getPlanning } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { formatDate, formatDateTime, STATUTS_RESERVATION } from '../utils/labels.js';

const DAY = 24 * 60 * 60 * 1000;
const EMPTY_RESERVATIONS = [];

function displayName(value) {
  if (!value) return '—';
  return typeof value === 'object' ? value.nom ?? value.reference ?? '—' : value;
}

function computeTimeline(reservations) {
  const starts = reservations
    .map((item) => new Date(item.dateDebut).getTime())
    .filter(Number.isFinite);
  const ends = reservations
    .map((item) => new Date(item.dateFin).getTime())
    .filter(Number.isFinite);

  if (starts.length === 0 || ends.length === 0) {
    const now = Date.now();
    return { start: now, end: now + 7 * DAY };
  }

  const min = Math.min(...starts);
  const max = Math.max(...ends);
  const margin = Math.max((max - min) * 0.04, 2 * 60 * 60 * 1000);

  return { start: min - margin, end: max + margin };
}

function hoursLate(dateFin) {
  const diff = Date.now() - new Date(dateFin).getTime();
  if (!Number.isFinite(diff) || diff <= 0) return 0;
  return Math.max(1, Math.round(diff / (60 * 60 * 1000)));
}

/**
 * Planning de type Gantt : chaque réservation est une barre positionnée
 * sur une échelle de temps commune. Les emprunts en retard sont listés
 * juste en dessous via GET /api/borrowings/overdue.
 */
export default function PlanningPage() {
  const planningQuery = useQuery({
    queryKey: queryKeys.planning({}),
    queryFn: () => getPlanning(),
  });
  const overdueQuery = useQuery({
    queryKey: queryKeys.overdue,
    queryFn: getOverdueBorrowings,
  });

  const reservations = planningQuery.data ?? EMPTY_RESERVATIONS;
  const overdue = overdueQuery.data ?? [];
  const timeline = useMemo(() => computeTimeline(reservations), [reservations]);
  const ticks = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) =>
        timeline.start + ((timeline.end - timeline.start) * index) / 5,
      ),
    [timeline],
  );

  return (
    <section className="card">
      <p className="eyebrow">Planification</p>
      <h1>Planning des réservations</h1>
      <p className="muted">
        Vue Gantt des créneaux réservés. Les barres sont colorées selon le statut de la
        réservation.
      </p>

      {planningQuery.isPending && <Feedback variant="loading" title="Chargement du planning…" />}
      {planningQuery.isError && (
        <Feedback variant="error" title="Impossible de charger le planning.">
          {getErrorMessage(planningQuery.error)}
        </Feedback>
      )}

      {!planningQuery.isPending && !planningQuery.isError && reservations.length === 0 && (
        <Feedback variant="empty" title="Aucune réservation sur la période." />
      )}

      {!planningQuery.isPending && !planningQuery.isError && reservations.length > 0 && (
        <div className="gantt" role="table" aria-label="Planning des réservations">
          <div className="gantt-scale" aria-hidden="true">
            {ticks.map((tick) => (
              <span
                key={tick}
                style={{ left: `${((tick - timeline.start) / (timeline.end - timeline.start)) * 100}%` }}
              >
                {formatDate(tick)}
              </span>
            ))}
          </div>

          {reservations.map((reservation) => {
            const start = new Date(reservation.dateDebut).getTime();
            const end = new Date(reservation.dateFin).getTime();
            const safeStart = Number.isFinite(start) ? start : timeline.start;
            const safeEnd = Number.isFinite(end) && end > safeStart ? end : safeStart + 60 * 60 * 1000;
            const total = timeline.end - timeline.start;
            const left = Math.min(100, Math.max(0, ((safeStart - timeline.start) / total) * 100));
            const width = Math.max(2, Math.min(100 - left, ((safeEnd - safeStart) / total) * 100));

            return (
              <div className="gantt-row" role="row" key={getId(reservation)}>
                <div className="gantt-label" role="rowheader">
                  <strong>{displayName(reservation.materielId)}</strong>
                  <span>{displayName(reservation.userId)}</span>
                  <span className="muted">
                    {formatDateTime(reservation.dateDebut)} → {formatDateTime(reservation.dateFin)}
                  </span>
                </div>
                <div className="gantt-track" role="cell">
                  <div
                    className={`gantt-bar gantt-bar-${reservation.statut.toLowerCase().replace('_', '-')}`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                    title={`${displayName(reservation.materielId)} — ${STATUTS_RESERVATION[reservation.statut] ?? reservation.statut}`}
                  >
                    <span>{STATUTS_RESERVATION[reservation.statut] ?? reservation.statut}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h2>Emprunts en retard</h2>
      {overdueQuery.isPending && (
        <Feedback variant="loading" title="Recherche des emprunts en retard…" />
      )}
      {overdueQuery.isError && (
        <Feedback variant="error" title="Impossible de charger les emprunts en retard.">
          {getErrorMessage(overdueQuery.error)}
        </Feedback>
      )}
      {!overdueQuery.isPending && !overdueQuery.isError && overdue.length === 0 && (
        <Feedback variant="success" title="Aucun emprunt en retard." />
      )}

      <div className="reservation-list">
        {overdue.map((reservation) => (
          <article className="reservation-card" key={getId(reservation)}>
            <div className="item-card-header">
              <h2>{displayName(reservation.materielId)}</h2>
              <StatusBadge value={reservation.statut} />
            </div>
            <p>Client : {displayName(reservation.userId)}</p>
            <p>Magasin : {displayName(reservation.magasinId)}</p>
            <p>Fin prévue : {formatDateTime(reservation.dateFin)}</p>
            <p className="error-message">
              Retard constaté : environ {hoursLate(reservation.dateFin)} heure(s).
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
