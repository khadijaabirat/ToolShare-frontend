import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Feedback from './Feedback.jsx';
import { handoverReservation, returnReservation } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { ETATS_RETOUR } from '../utils/labels.js';

// Actions opérationnelles du manager : remise puis retour d'un équipement.
export default function ManagerReservationActions({ reservation }) {
  const queryClient = useQueryClient();
  const [etatRetour, setEtatRetour] = useState('BON_ETAT');
  // Un retard est détecté automatiquement quand la date de fin prévue est dépassée.
  const retardDetecte = reservation.dateFin
    ? new Date(reservation.dateFin).getTime() < Date.now()
    : false;
  const [retardConstate, setRetardConstate] = useState(retardDetecte);
  const reservationId = getId(reservation);
  const magasinId = getId(reservation.magasinId);

  function refreshAfterAction() {
    queryClient.invalidateQueries({ queryKey: queryKeys.allReservations });
    queryClient.invalidateQueries({ queryKey: queryKeys.materials() });
    queryClient.invalidateQueries({ queryKey: queryKeys.catalogue(magasinId) });
  }

  const handover = useMutation({
    mutationFn: () => handoverReservation(reservationId),
    onSuccess: refreshAfterAction,
  });
  const retour = useMutation({
    mutationFn: () => returnReservation(reservationId, etatRetour, retardConstate),
    onSuccess: refreshAfterAction,
  });

  const error = handover.isError ? handover.error : retour.isError ? retour.error : null;
  const isPending = handover.isPending || retour.isPending;

  return (
    <div className="manager-actions">
      {reservation.statut === 'CONFIRMEE' && (
        <button
          type="button"
          className="button button-primary button-small"
          onClick={() => handover.mutate()}
          disabled={isPending}
        >
          Enregistrer la remise
        </button>
      )}

      {reservation.statut === 'EN_COURS' && (
        <div className="return-form">
          <label htmlFor={`etat-${reservation.id}`}>État au retour</label>
          <select
            id={`etat-${reservation.id}`}
            className="search-input"
            value={etatRetour}
            onChange={(event) => setEtatRetour(event.target.value)}
          >
            {Object.entries(ETATS_RETOUR).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <label className="checkbox-label" htmlFor={`retard-${reservation.id}`}>
            <input
              id={`retard-${reservation.id}`}
              type="checkbox"
              checked={retardConstate}
              onChange={(event) => setRetardConstate(event.target.checked)}
            />
            Retard constaté{retardDetecte ? ' (détecté automatiquement)' : ''}
          </label>
          <button
            type="button"
            className="button button-primary button-small"
            onClick={() => retour.mutate()}
            disabled={isPending}
          >
            Enregistrer le retour
          </button>
        </div>
      )}

      {error && <Feedback variant="error" title={getErrorMessage(error)} />}
    </div>
  );
}
