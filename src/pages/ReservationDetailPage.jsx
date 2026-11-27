import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import CancelReservationButton from '../components/CancelReservationButton.jsx';
import Feedback from '../components/Feedback.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getMyReservations } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { formatDateTime, ETATS_RETOUR } from '../utils/labels.js';

function displayName(value) {
  if (!value) return '—';
  return typeof value === 'object' ? value.nom ?? value.reference ?? '—' : value;
}

export default function ReservationDetailPage() {
  const { reservationId } = useParams();
  const { data: reservations = [], isPending, isError, error } = useQuery({
    queryKey: queryKeys.mesReservations,
    queryFn: getMyReservations,
  });

  const reservation = reservations.find((item) => getId(item) === reservationId);

  if (isPending) return <Feedback variant="loading" title="Chargement du détail…" />;
  if (isError) {
    return (
      <Feedback variant="error" title="Impossible de charger le détail.">
        {getErrorMessage(error)}
      </Feedback>
    );
  }
  if (!reservation) {
    return <Feedback variant="empty" title="Réservation introuvable." />;
  }

  return (
    <section className="card form-card-wide">
      <Link to="/client/reservations">← Mes réservations</Link>
      <p className="eyebrow">Détail de la réservation</p>
      <h1>{displayName(reservation.materielId)}</h1>
      <p>
        <StatusBadge value={reservation.statut} />
      </p>

      <dl className="recap-list">
        <div>
          <dt>Magasin</dt>
          <dd>{displayName(reservation.magasinId)}</dd>
        </div>
        <div>
          <dt>Matériel</dt>
          <dd>{displayName(reservation.materielId)}</dd>
        </div>
        <div>
          <dt>Début prévu</dt>
          <dd>{formatDateTime(reservation.dateDebut)}</dd>
        </div>
        <div>
          <dt>Fin prévue</dt>
          <dd>{formatDateTime(reservation.dateFin)}</dd>
        </div>
        <div>
          <dt>Durée</dt>
          <dd>{reservation.dureeHeures} heure(s)</dd>
        </div>
        <div>
          <dt>Date de retour</dt>
          <dd>{formatDateTime(reservation.dateReelleDeReteur)}</dd>
        </div>
        <div>
          <dt>État constaté</dt>
          <dd>{ETATS_RETOUR[reservation.etatRetour] ?? '—'}</dd>
        </div>
      </dl>

      <div className="form-actions">
        <CancelReservationButton
          reservationId={getId(reservation)}
          statut={reservation.statut}
          dateDebut={reservation.dateDebut}
        />
      </div>
    </section>
  );
}
