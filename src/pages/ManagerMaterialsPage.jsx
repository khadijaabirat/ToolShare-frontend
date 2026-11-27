import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Feedback from '../components/Feedback.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getMaterials, toggleMaterialActivation } from '../services/materielService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';

export default function ManagerMaterialsPage() {
  const queryClient = useQueryClient();
  const [showActive, setShowActive] = useState(true);
  const [search, setSearch] = useState('');

  const materialsQuery = useQuery({
    queryKey: queryKeys.materials(showActive),
    queryFn: () => getMaterials(showActive),
  });

  const activation = useMutation({
    mutationFn: ({ id, isActive }) => toggleMaterialActivation(id, isActive),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['materials'] });
      queryClient.invalidateQueries({ queryKey: ['catalogue'] });
    },
  });

  const visibleMaterials = useMemo(() => {
    const terme = search.trim().toLowerCase();
    if (!terme) return materialsQuery.data ?? [];
    return (materialsQuery.data ?? []).filter((item) =>
      `${item.nom} ${item.reference} ${item.categorie}`.toLowerCase().includes(terme),
    );
  }, [materialsQuery.data, search]);

  return (
    <section className="card">
      <p className="eyebrow">Espace Manager</p>
      <h1>Matériel de votre magasin</h1>
      <p className="intro">Le backend limite automatiquement la liste à votre magasin.</p>

      <div className="filters">
        <div>
          <label htmlFor="material-status">Afficher</label>
          <select
            id="material-status"
            className="search-input"
            value={showActive ? 'true' : 'false'}
            onChange={(event) => setShowActive(event.target.value === 'true')}
          >
            <option value="true">Matériel actif</option>
            <option value="false">Matériel désactivé</option>
          </select>
        </div>
        <div>
          <label htmlFor="manager-material-search">Rechercher</label>
          <input
            id="manager-material-search"
            type="search"
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nom, référence, catégorie…"
          />
        </div>
      </div>

      {materialsQuery.isPending && <Feedback variant="loading" title="Chargement du matériel…" />}
      {materialsQuery.isError && (
        <Feedback variant="error" title="Impossible de charger le matériel.">
          {getErrorMessage(materialsQuery.error)}
        </Feedback>
      )}
      {!materialsQuery.isPending && !materialsQuery.isError && visibleMaterials.length === 0 && (
        <Feedback variant="empty" title="Aucun matériel à afficher." />
      )}

      <div className="reservation-list">
        {visibleMaterials.map((item) => (
          <article className="reservation-card" key={getId(item)}>
            <div className="item-card-header">
              <h2>{item.nom}</h2>
              <StatusBadge value={item.statut} />
            </div>
            <p className="reference">Réf. {item.reference}</p>
            <p className="muted">{item.categorie}</p>
            <div className="form-actions">
              <button
                type="button"
                className="button button-ghost button-small"
                onClick={() => activation.mutate({ id: getId(item), isActive: !showActive })}
                disabled={activation.isPending}
              >
                {showActive ? 'Désactiver' : 'Réactiver'}
              </button>
            </div>
            {activation.isError && (
              <Feedback variant="error" title={getErrorMessage(activation.error)} />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
