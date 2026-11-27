import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Feedback from '../components/Feedback.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  getActiveMagasins,
  getCatalogueByMagasin,
  getMagasinById,
} from '../services/magasinService.js';
import { createReservation } from '../services/reservationService.js';
import { queryKeys } from '../services/queryKeys.js';
import { getId, getErrorMessage } from '../utils/apiHelpers.js';
import { addHours, toDateTimeLocal } from '../utils/dates.js';
import { formatDateTime } from '../utils/labels.js';

export default function ReservationPage() {
  const { materielId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Les champs du formulaire sont contrôlés par useState.
  const [magasinId, setMagasinId] = useState(searchParams.get('magasinId') || '');
  const [selectedMaterielId, setSelectedMaterielId] = useState(materielId || '');
  const [dateDebut, setDateDebut] = useState('');
  const [dureeHeures, setDureeHeures] = useState('1');
  const [step, setStep] = useState(1); // 1 = formulaire, 2 = récapitulatif
  const [formError, setFormError] = useState('');

  const magasinsQuery = useQuery({
    queryKey: queryKeys.magasins,
    queryFn: getActiveMagasins,
  });
  const catalogueQuery = useQuery({
    queryKey: queryKeys.catalogue(magasinId),
    queryFn: () => getCatalogueByMagasin(magasinId),
    enabled: Boolean(magasinId),
  });
  const magasinQuery = useQuery({
    queryKey: queryKeys.magasin(magasinId),
    queryFn: () => getMagasinById(magasinId),
    enabled: Boolean(magasinId),
  });

  const selectedMaterial = useMemo(
    () => (catalogueQuery.data ?? []).find((item) => getId(item) === selectedMaterielId),
    [catalogueQuery.data, selectedMaterielId],
  );

  const mutation = useMutation({
    mutationFn: createReservation,
    onSuccess: () => {
      // La liste "mes réservations" sera recalculée quand on y arrivera.
      queryClient.invalidateQueries({ queryKey: queryKeys.mesReservations });
      navigate('/client/reservations', { replace: true, state: { success: true } });
    },
  });

  function handleFormSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (!magasinId || !selectedMaterielId || !dateDebut) {
      setFormError('Veuillez choisir un magasin, un matériel et une date de début.');
      return;
    }
    const hours = Number(dureeHeures);
    if (!Number.isFinite(hours) || hours <= 0) {
      setFormError('La durée doit être strictement positive.');
      return;
    }
    if (new Date(dateDebut).getTime() <= Date.now()) {
      setFormError('La date de début ne peut pas être dans le passé.');
      return;
    }
    setStep(2);
  }

  function handleConfirm() {
    mutation.mutate({
      magasinId,
      materielId: selectedMaterielId,
      dateDebut: new Date(dateDebut).toISOString(),
      dureeHeures: Number(dureeHeures),
    });
  }

  const dateFin = addHours(dateDebut, dureeHeures);

  return (
    <section className="card form-card form-card-wide">
      <p className="eyebrow">Nouvelle réservation</p>
      <h1>{step === 1 ? 'Réserver un matériel' : 'Récapitulatif'}</h1>

      {step === 1 ? (
        <form className="form" onSubmit={handleFormSubmit}>
          <label htmlFor="reservation-store">Magasin</label>
          <select
            id="reservation-store"
            className="search-input"
            value={magasinId}
            onChange={(event) => {
              setMagasinId(event.target.value);
              setSelectedMaterielId('');
            }}
            required
          >
            <option value="">Choisir un magasin…</option>
            {(magasinsQuery.data ?? []).map((magasin) => (
              <option key={getId(magasin)} value={getId(magasin)}>
                {magasin.nom}
              </option>
            ))}
          </select>

          <label htmlFor="reservation-material">Matériel</label>
          <select
            id="reservation-material"
            className="search-input"
            value={selectedMaterielId}
            onChange={(event) => setSelectedMaterielId(event.target.value)}
            required
          >
            <option value="">Choisir un matériel…</option>
            {(catalogueQuery.data ?? []).map((item) => (
              <option key={getId(item)} value={getId(item)}>
                {item.nom} — {item.reference} ({item.statut})
              </option>
            ))}
          </select>

          {selectedMaterial?.statut === 'INDISPONIBLE' && (
            <Feedback variant="error" title="Ce matériel est indisponible.">
              Choisissez un autre équipement.
            </Feedback>
          )}

          <label htmlFor="reservation-start">Date et heure de début</label>
          <input
            id="reservation-start"
            type="datetime-local"
            className="search-input"
            min={toDateTimeLocal()}
            value={dateDebut}
            onChange={(event) => setDateDebut(event.target.value)}
            required
          />

          <label htmlFor="reservation-duration">Durée (heures)</label>
          <input
            id="reservation-duration"
            type="number"
            className="search-input"
            min="1"
            step="1"
            value={dureeHeures}
            onChange={(event) => setDureeHeures(event.target.value)}
            required
          />

          {formError && <Feedback variant="error" title={formError} />}

          <div className="form-actions">
            <Link className="button button-ghost" to="/client/magasins">
              Annuler
            </Link>
            <button type="submit" className="button button-primary">
              Continuer
            </button>
          </div>
        </form>
      ) : (
        <div className="recap">
          <dl className="recap-list">
            <div>
              <dt>Magasin</dt>
              <dd>{magasinQuery.data?.nom ?? '—'}</dd>
            </div>
            <div>
              <dt>Matériel</dt>
              <dd>
                {selectedMaterial?.nom ?? '—'}{' '}
                {selectedMaterial && <StatusBadge value={selectedMaterial.statut} />}
              </dd>
            </div>
            <div>
              <dt>Référence</dt>
              <dd>{selectedMaterial?.reference ?? '—'}</dd>
            </div>
            <div>
              <dt>Début</dt>
              <dd>{formatDateTime(dateDebut)}</dd>
            </div>
            <div>
              <dt>Fin calculée</dt>
              <dd>{dateFin ? formatDateTime(dateFin) : '—'}</dd>
            </div>
            <div>
              <dt>Durée</dt>
              <dd>{dureeHeures} heure(s)</dd>
            </div>
          </dl>

          <p className="muted">
            La réservation ne sera confirmée qu’après validation par l’API.
          </p>

          {mutation.isError && (
            <Feedback variant="error" title="Réservation refusée.">
              {getErrorMessage(mutation.error, 'Le créneau est peut-être déjà pris.')}
            </Feedback>
          )}

          <div className="form-actions">
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                mutation.reset();
                setStep(1);
              }}
            >
              Modifier
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={handleConfirm}
              disabled={mutation.isPending || selectedMaterial?.statut === 'INDISPONIBLE'}
            >
              {mutation.isPending ? 'Envoi…' : 'Confirmer la réservation'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
