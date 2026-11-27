import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import AssignManagerSelect from '../components/AssignManagerSelect.jsx';
import Feedback from '../components/Feedback.jsx';
import {
  createMagasin,
  desactiveMagasin,
  getAllMagasins,
  updateMagasin,
} from '../services/magasinService.js';
import { getUsers } from '../services/userService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { ROLES } from '../utils/roles.js';

const emptyForm = { nom: '', adresse: '', site: '' };

export default function AdminStoresPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const magasinsQuery = useQuery({ queryKey: queryKeys.allMagasins, queryFn: getAllMagasins });
  const usersQuery = useQuery({ queryKey: queryKeys.users, queryFn: getUsers });

  function refresh() {
    queryClient.invalidateQueries({ queryKey: queryKeys.allMagasins });
    queryClient.invalidateQueries({ queryKey: queryKeys.magasins });
  }

  const saveMutation = useMutation({
    mutationFn: ({ id, data }) => (id ? updateMagasin(id, data) : createMagasin(data)),
    onSuccess: () => {
      setForm(emptyForm);
      setEditingId(null);
      refresh();
    },
  });
  const desactiveMutation = useMutation({
    mutationFn: desactiveMagasin,
    onSuccess: refresh,
  });

  function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    if (!form.nom.trim() || !form.adresse.trim() || !form.site.trim()) {
      setFormError('Le nom, l’adresse et le site sont obligatoires.');
      return;
    }
    saveMutation.mutate({ id: editingId, data: form });
  }

  function managerOf(magasinId) {
    return (usersQuery.data ?? []).find(
      (user) =>
        user.role === ROLES.MANAGER &&
        getId(user.magasinId) === magasinId &&
        user.isActive,
    );
  }

  return (
    <section className="card">
      <p className="eyebrow">Administration</p>
      <h1>Gestion des magasins</h1>

      <form className="form admin-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Modifier le magasin' : 'Créer un magasin'}</h2>
        <label htmlFor="store-nom">Nom</label>
        <input
          id="store-nom"
          className="search-input"
          value={form.nom}
          onChange={(event) => setForm({ ...form, nom: event.target.value })}
          required
        />
        <label htmlFor="store-adresse">Adresse</label>
        <input
          id="store-adresse"
          className="search-input"
          value={form.adresse}
          onChange={(event) => setForm({ ...form, adresse: event.target.value })}
          required
        />
        <label htmlFor="store-site">Site</label>
        <input
          id="store-site"
          className="search-input"
          value={form.site}
          onChange={(event) => setForm({ ...form, site: event.target.value })}
          required
        />
        {formError && <Feedback variant="error" title={formError} />}
        {saveMutation.isError && (
          <Feedback variant="error" title={getErrorMessage(saveMutation.error)} />
        )}
        <div className="form-actions">
          {editingId && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Annuler
            </button>
          )}
          <button type="submit" className="button button-primary" disabled={saveMutation.isPending}>
            {editingId ? 'Enregistrer' : 'Créer le magasin'}
          </button>
        </div>
      </form>

      {magasinsQuery.isPending && <Feedback variant="loading" title="Chargement des magasins…" />}
      {magasinsQuery.isError && (
        <Feedback variant="error" title="Impossible de charger les magasins.">
          {getErrorMessage(magasinsQuery.error)}
        </Feedback>
      )}

      <div className="reservation-list">
        {(magasinsQuery.data ?? []).map((magasin) => {
          const id = getId(magasin);
          const manager = managerOf(id);
          return (
            <article className="reservation-card" key={id}>
              <div className="item-card-header">
                <h2>{magasin.nom}</h2>
                <span className={`status-badge ${magasin.isActive ? 'status-disponible' : 'status-indisponible'}`}>
                  {magasin.isActive ? 'Actif' : 'Désactivé'}
                </span>
              </div>
              <p>{magasin.adresse}</p>
              <p className="muted">Site : {magasin.site}</p>

              <AssignManagerSelect
                magasinId={id}
                currentManagerId={manager ? getId(manager) : ''}
              />

              <div className="form-actions">
                <button
                  type="button"
                  className="button button-ghost button-small"
                  onClick={() => {
                    setEditingId(id);
                    setForm({ nom: magasin.nom, adresse: magasin.adresse, site: magasin.site });
                  }}
                >
                  Modifier
                </button>
                {magasin.isActive && (
                  <button
                    type="button"
                    className="button button-ghost button-small"
                    onClick={() => desactiveMutation.mutate(id)}
                    disabled={desactiveMutation.isPending}
                  >
                    Désactiver
                  </button>
                )}
              </div>
              {desactiveMutation.isError && (
                <Feedback variant="error" title={getErrorMessage(desactiveMutation.error)} />
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
