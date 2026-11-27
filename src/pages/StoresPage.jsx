import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import Feedback from '../components/Feedback.jsx';
import { getActiveMagasins } from '../services/magasinService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';

export default function StoresPage() {
  const [search, setSearch] = useState('');
  const { data: magasins = [], isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.magasins,
    queryFn: getActiveMagasins,
  });

  // useMemo évite de refiltrer la liste quand un autre état change (ici la saisie).
  const filteredMagasins = useMemo(() => {
    const terme = search.trim().toLowerCase();
    if (!terme) return magasins;
    return magasins.filter((magasin) =>
      [magasin.nom, magasin.adresse, magasin.site]
        .join(' ')
        .toLowerCase()
        .includes(terme),
    );
  }, [magasins, search]);

  return (
    <section className="card">
      <p className="eyebrow">Espace Client</p>
      <h1>Nos magasins</h1>
      <p className="intro">Choisissez un magasin pour découvrir son matériel.</p>

      <label className="search-field" htmlFor="store-search">
        Rechercher un magasin
      </label>
      <input
        id="store-search"
        type="search"
        className="search-input"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Nom, adresse ou site…"
      />

      {isPending && <Feedback variant="loading" title="Chargement des magasins…" />}
      {isError && (
        <Feedback variant="error" title="Impossible de charger les magasins.">
          {getErrorMessage(error)}
          <button type="button" className="button button-ghost" onClick={() => refetch()}>
            Réessayer
          </button>
        </Feedback>
      )}
      {!isPending && !isError && filteredMagasins.length === 0 && (
        <Feedback variant="empty" title="Aucun magasin trouvé." />
      )}

      <div className="card-grid">
        {filteredMagasins.map((magasin) => (
          <article className="item-card" key={getId(magasin)}>
            <h2>{magasin.nom}</h2>
            <p>{magasin.adresse}</p>
            <p className="muted">{magasin.site}</p>
            <Link
              className="button button-primary button-small"
              to={`/client/magasins/${getId(magasin)}`}
            >
              Voir le matériel
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
