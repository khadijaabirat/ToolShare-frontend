import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Feedback from './Feedback.jsx';
import { assignManager } from '../services/magasinService.js';
import { getManagers } from '../services/userService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getErrorMessage } from '../utils/apiHelpers.js';

// Affecte (ou réaffecte) un gestionnaire à un magasin.
export default function AssignManagerSelect({ magasinId, currentManagerId }) {
  const queryClient = useQueryClient();
  const managersQuery = useQuery({ queryKey: queryKeys.users, queryFn: getManagers });

  const mutation = useMutation({
    mutationFn: (managerId) => assignManager(magasinId, managerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users });
      queryClient.invalidateQueries({ queryKey: queryKeys.allMagasins });
    },
  });

  return (
    <div className="assign-block">
      <label htmlFor={`manager-${magasinId}`}>Gestionnaire affecté</label>
      <select
        id={`manager-${magasinId}`}
        className="search-input"
        value={currentManagerId ?? ''}
        onChange={(event) => {
          if (event.target.value) mutation.mutate(event.target.value);
        }}
        disabled={managersQuery.isPending || mutation.isPending}
      >
        <option value="">Choisir un gestionnaire…</option>
        {(managersQuery.data ?? []).map((manager) => (
          <option key={manager._id ?? manager.id} value={manager._id ?? manager.id}>
            {manager.prenom} {manager.nom}
          </option>
        ))}
      </select>
      {mutation.isError && (
        <Feedback variant="error" title={getErrorMessage(mutation.error)} />
      )}
    </div>
  );
}
