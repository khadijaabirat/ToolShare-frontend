import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import Feedback from '../components/Feedback.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { getCatalogueByMagasin, getMagasinById } from '../services/magasinService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';

const PAGE_SIZE = 6;

export default function StoreDetailPage() {
  const { magasinId } = useParams();
  const [search, setSearch] = useState('');
  const [categorie, setCategorie] = useState('');
  const [page, setPage] = useState(1);

  const magasinQuery = useQuery({
    queryKey: queryKeys.magasin(magasinId),
    queryFn: () => getMagasinById(magasinId),
  });
  const catalogueQuery = useQuery({
    queryKey: queryKeys.catalogue(magasinId),
    queryFn: () => getCatalogueByMagasin(magasinId),
  });

  const categories = useMemo(
    () => [...new Set((catalogueQuery.data ?? []).map((item) => item.categorie))].sort(),
    [catalogueQuery.data],
  );

  const filtered = useMemo(() => {
    const terme = search.trim().toLowerCase();
    return (catalogueQuery.data ?? []).filter((item) => {
      const correspond =
        !terme ||
        `${item.nom} ${item.reference} ${item.categorie}`
          .toLowerCase()
          .includes(terme);
      const bonneCategorie = !categorie || item.categorie === categorie;
      return correspond && bonneCategorie;
    });
  }, [catalogueQuery.data, search, categorie]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visibleItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Quand on change de filtre ou de magasin, on revient à la première page.
  useEffect(() => {
    setPage(1);
  }, [search, categorie, magasinId]);

  if (magasinQuery.isPending) {
    return <Feedback variant="loading" title="Chargement du magasin…" />;
  }

  if (magasinQuery.isError) {
    return (
      <Feedback variant="error" title="Magasin introuvable.">
        {getErrorMessage(magasinQuery.error)}
        <Link className="button button-ghost" to="/client/magasins">
          Retour aux magasins
        </Link>
      </Feedback>
    );
  }

  return (
    <section className="card">
      <p className="eyebrow">Catalogue</p>
      <h1>{magasinQuery.data.nom}</h1>
      <p className="intro">
        {magasinQuery.data.adresse} · {magasinQuery.data.site}
      </p>
      <Link to="/client/magasins">← Tous les magasins</Link>

      <div className="filters">
        <div>
          <label htmlFor="material-search">Rechercher un matériel</label>
          <input
            id="material-search"
            type="search"
            className="search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nom ou référence…"
          />
        </div>
        <div>
          <label htmlFor="category-filter">Catégorie</label>
          <select
            id="category-filter"
            className="search-input"
            value={categorie}
            onChange={(event) => setCategorie(event.target.value)}
          >
            <option value="">Toutes les catégories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {catalogueQuery.isPending && (
        <Feedback variant="loading" title="Chargement du matériel…" />
      )}
      {catalogueQuery.isError && (
        <Feedback variant="error" title="Impossible de charger le catalogue.">
          {getErrorMessage(catalogueQuery.error)}
          <button
            type="button"
            className="button button-ghost"
            onClick={() => catalogueQuery.refetch()}
          >
            Réessayer
          </button>
        </Feedback>
      )}
      {!catalogueQuery.isPending && !catalogueQuery.isError && filtered.length === 0 && (
        <Feedback variant="empty" title="Aucun matériel ne correspond à votre recherche." />
      )}

      <div className="card-grid">
        {visibleItems.map((item) => (
          <article className="item-card" key={getId(item)}>
            <div className="item-card-header">
              <h2>{item.nom}</h2>
              <StatusBadge value={item.statut} />
            </div>
            <p className="reference">Réf. {item.reference}</p>
            <p className="muted">{item.categorie}</p>
            <p>{item.description || 'Aucune description.'}</p>
            {item.statut === 'DISPONIBLE' ? (
              <Link
                className="button button-primary button-small"
                to={`/client/reserver/${getId(item)}?magasinId=${magasinId}`}
              >
                Réserver
              </Link>
            ) : (
              <button type="button" className="button button-ghost button-small" disabled>
                Indisponible
              </button>
            )}
          </article>
        ))}
      </div>

      {filtered.length > PAGE_SIZE && (
        <nav className="pagination" aria-label="Pagination du catalogue">
          <button
            type="button"
            className="button button-ghost button-small"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            disabled={page === 1}
          >
            ← Précédent
          </button>
          <span>
            Page {page} / {pageCount}
          </span>
          <button
            type="button"
            className="button button-ghost button-small"
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
            disabled={page === pageCount}
          >
            Suivant →
          </button>
        </nav>
      )}
    </section>
  );
}
