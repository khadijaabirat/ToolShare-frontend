import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Feedback from '../components/Feedback.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getAllMagasins } from '../services/magasinService.js';
import { getMaterials } from '../services/materielService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';

export default function AdminMaterialsPage() {
  const materialsQuery = useQuery({
    queryKey: queryKeys.materials(true),
    queryFn: () => getMaterials(true),
  });
  const magasinsQuery = useQuery({ queryKey: queryKeys.allMagasins, queryFn: getAllMagasins });

  const storeNames = useMemo(() => {
    const names = new Map();
    (magasinsQuery.data ?? []).forEach((magasin) => {
      names.set(getId(magasin), magasin.nom);
    });
    return names;
  }, [magasinsQuery.data]);

  const isLoading = materialsQuery.isPending || magasinsQuery.isPending;
  const error = materialsQuery.error ?? magasinsQuery.error;

  return (
    <section className="card">
      <p className="eyebrow">Administration</p>
      <h1>Parc matériel global</h1>

      {isLoading && <Feedback variant="loading" title="Chargement du matériel…" />}
      {error && (
        <Feedback variant="error" title="Impossible de charger le matériel.">
          {getErrorMessage(error)}
        </Feedback>
      )}

      <div className="reservation-list">
        {(materialsQuery.data ?? []).map((item) => (
          <article className="reservation-card" key={getId(item)}>
            <div className="item-card-header">
              <h2>{item.nom}</h2>
              <StatusBadge value={item.statut} />
            </div>
            <p className="reference">Réf. {item.reference}</p>
            <p className="muted">
              {item.categorie} · Magasin : {storeNames.get(getId(item.magasinId)) ?? '—'}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
