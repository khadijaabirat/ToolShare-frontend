import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Feedback from '../components/Feedback.jsx';
import { getAllMagasins } from '../services/magasinService.js';
import { createUser, deactivateUser, getUsers } from '../services/userService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { ROLES } from '../utils/roles.js';

const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrateur',
  [ROLES.MANAGER]: 'Manager',
  [ROLES.CLIENT]: 'Client',
};

const emptyForm = {
  nom: '',
  prenom: '',
  email: '',
  password: '',
  role: ROLES.CLIENT,
  magasinId: '',
};

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');

  const usersQuery = useQuery({ queryKey: queryKeys.users, queryFn: getUsers });
  const magasinsQuery = useQuery({ queryKey: queryKeys.allMagasins, queryFn: getAllMagasins });

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      setForm(emptyForm);
      queryClient.invalidateQueries({ queryKey: queryKeys.users });
    },
  });
  const deactivateMutation = useMutation({
    mutationFn: deactivateUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.users }),
  });

  function handleSubmit(event) {
    event.preventDefault();
    setFormError('');
    if (form.role === ROLES.MANAGER && !form.magasinId) {
      setFormError('Un manager doit être affecté à un magasin.');
      return;
    }
    const payload = {
      nom: form.nom,
      prenom: form.prenom,
      email: form.email,
      password: form.password,
      role: form.role,
    };
    if (form.magasinId && form.role === ROLES.MANAGER) {
      payload.magasinId = form.magasinId;
    }
    createMutation.mutate(payload);
  }

  return (
    <section className="card">
      <p className="eyebrow">Administration</p>
      <h1>Gestion des utilisateurs</h1>
      <p className="intro">Les comptes sont créés ici : il n’y a pas d’inscription publique.</p>

      <form className="form admin-form" onSubmit={handleSubmit}>
        <h2>Créer un compte</h2>
        <div className="filters">
          <div>
            <label htmlFor="user-prenom">Prénom</label>
            <input
              id="user-prenom"
              className="search-input"
              value={form.prenom}
              onChange={(event) => setForm({ ...form, prenom: event.target.value })}
              required
            />
          </div>
          <div>
            <label htmlFor="user-nom">Nom</label>
            <input
              id="user-nom"
              className="search-input"
              value={form.nom}
              onChange={(event) => setForm({ ...form, nom: event.target.value })}
              required
            />
          </div>
        </div>
        <label htmlFor="user-email">E-mail</label>
        <input
          id="user-email"
          type="email"
          className="search-input"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
          required
        />
        <label htmlFor="user-password">Mot de passe</label>
        <input
          id="user-password"
          type="password"
          className="search-input"
          value={form.password}
          onChange={(event) => setForm({ ...form, password: event.target.value })}
          minLength="8"
          required
        />
        <label htmlFor="user-role">Rôle</label>
        <select
          id="user-role"
          className="search-input"
          value={form.role}
          onChange={(event) => setForm({ ...form, role: event.target.value })}
        >
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        {form.role === ROLES.MANAGER && (
          <>
            <label htmlFor="user-magasin">Magasin du manager</label>
            <select
              id="user-magasin"
              className="search-input"
              value={form.magasinId}
              onChange={(event) => setForm({ ...form, magasinId: event.target.value })}
              required
            >
              <option value="">Choisir un magasin…</option>
              {(magasinsQuery.data ?? []).map((magasin) => (
                <option key={getId(magasin)} value={getId(magasin)}>
                  {magasin.nom}
                </option>
              ))}
            </select>
          </>
        )}

        {formError && <Feedback variant="error" title={formError} />}
        {createMutation.isError && (
          <Feedback variant="error" title={getErrorMessage(createMutation.error)} />
        )}
        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={createMutation.isPending}>
            Créer le compte
          </button>
        </div>
      </form>

      {usersQuery.isPending && <Feedback variant="loading" title="Chargement des utilisateurs…" />}
      {usersQuery.isError && (
        <Feedback variant="error" title="Impossible de charger les utilisateurs.">
          {getErrorMessage(usersQuery.error)}
        </Feedback>
      )}

      <div className="reservation-list">
        {(usersQuery.data ?? []).map((user) => (
          <article className="reservation-card" key={getId(user)}>
            <div className="item-card-header">
              <h2>
                {user.prenom} {user.nom}
              </h2>
              <span className="status-badge">{ROLE_LABELS[user.role] ?? user.role}</span>
            </div>
            <p className="muted">{user.email}</p>
            <p>Magasin : {user.magasinId?.nom ?? (user.magasinId ? 'affecté' : '—')}</p>
            <div className="form-actions">
              {user.isActive && (
                <button
                  type="button"
                  className="button button-ghost button-small"
                  onClick={() => deactivateMutation.mutate(getId(user))}
                  disabled={deactivateMutation.isPending}
                >
                  Désactiver
                </button>
              )}
              {!user.isActive && <span className="muted">Compte désactivé</span>}
            </div>
            {deactivateMutation.isError && (
              <Feedback variant="error" title={getErrorMessage(deactivateMutation.error)} />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
