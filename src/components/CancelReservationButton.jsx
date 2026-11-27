import { useMutation, useQueryClient } from '@tanstack/react-query';
import Feedback from './Feedback.jsx';
import { cancelReservation } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getErrorMessage } from '../utils/apiHelpers.js';

// On n'affiche le bouton que si l'annulation est réellement possible.
export default function CancelReservationButton({ reservationId, statut, dateDebut }) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => cancelReservation(reservationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.mesReservations });
    },
  });

  if (statut !== 'CONFIRMEE' || new Date(dateDebut).getTime() <= Date.now()) {
    return null;
  }

  return (
    <div className="cancel-block">
      <button
        type="button"
        className="button button-ghost button-small"
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
      >
        {mutation.isPending ? 'Annulation…' : 'Annuler la réservation'}
      </button>
      {mutation.isError && (
        <Feedback variant="error" title={getErrorMessage(mutation.error)} />
      )}
    </div>
  );
}
