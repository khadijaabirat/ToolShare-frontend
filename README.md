# ToolShare — frontend React

Application de réservation de matériel entre magasins. Ce dossier contient le **frontend React** ; l'API REST se trouve dans `ToolShare-main/`.

## Stack

- React 18 + Hooks, React Router 6
- Axios (appels API) et TanStack Query (cache, chargement, erreurs)
- Context API pour la session utilisateur
- CSS pur avec variables
- Jest + React Testing Library pour les tests
- Vite en développement, Nginx + Docker en production
- GitHub Actions pour la CI/CD et Docker Hub

## Démarrer en développement

```bash
# 1. Installer les dépendances du frontend
npm install

# 2. Configurer le backend (une seule fois)
cp ToolShare-main/.env.example ToolShare-main/.env
# Renseignez MONGO_URI et générez JWT_SECRET :
# node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"

# 3. Lancer MongoDB et le backend dans un terminal
cd ToolShare-main && docker compose up

# 4. Lancer le frontend dans un autre terminal (depuis la racine)
npm run dev
```

Le frontend tourne sur **http://localhost:5173**. Vite relaye les appels `/api` vers **http://localhost:3000** (le backend n'a pas de CORS).

> Sur une base vide, créez d'abord le premier administrateur :
> `GET /api/installation/status`, puis `POST /api/installation` avec `{nom, prenom, email, password}`.

## Commandes utiles

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement avec rechargement automatique |
| `npm run lint` | Vérification du code avec ESLint |
| `npm test` | Lancement des tests Jest (mode observateur : `npm run test:watch`) |
| `npm run build` | Compilation de production dans `dist/` |
| `npm run preview` | Prévisualisation locale du build |
| `npm test -- --runInBand` | Tests frontend (35 tests, 11 fichiers) |
| `npm test --prefix ToolShare-main` | Tests backend (143 tests) |

## Les trois espaces

| Rôle backend | Espace | Fonctions principales |
| --- | --- | --- |
| `Utilisateur` | `/client` | Catalogue des magasins actifs, recherche/filtre, réservation, mes réservations, annulation |
| `Gestionnaire` | `/manager` | Tableau de bord, matériel du magasin, remise et retour des équipements |
| `Admin` | `/admin` | Supervision globale, magasins, utilisateurs, parc matériel, réservations |

Les rôles sont vérifiés deux fois : par `ProtectedRoute` côté React, et par le backend via le JWT.

## Structure du projet

```text
src/
  components/     Petits composants réutilisables (Feedback, StatusBadge, …)
  context/        AuthProvider et contexte de session
  layouts/        PublicLayout et DashboardLayout
  pages/          Écrans publics, client, manager et admin
  services/       Appels Axios et clés du cache React Query
  styles/         Variables CSS et styles globaux
  utils/          Rôles, libellés, dates, helpers d'API
  App.jsx         Routes de l'application
  main.jsx        Point d'entrée + QueryClientProvider
```

## Docker (production)

```bash
cp .env.example .env
# Renseignez JWT_SECRET dans .env
docker compose up --build
```

Le site est alors disponible sur **http://localhost:8080**. Nginx sert React et relie `/api` au conteneur `backend`. Les données MongoDB sont conservées dans le volume `mongo_data`.

## CI/CD

Le workflow `.github/workflows/ci-cd.yml` contient trois jobs :

| Job | Vérifications |
| --- | --- |
| `quality` | `npm ci`, lint, 27 tests frontend, build |
| `backend` | `npm ci`, 143 tests API dans `ToolShare-main/` |
| `publish` | Publication sur Docker Hub (uniquement sur `main`, après les deux jobs ci-dessus) |

Chaque image est publiée avec **deux tags** : `latest` et le hash du commit (`github.sha`), ce qui permet de revenir à une version précise.

Ajoutez ces *secrets* dans les paramètres du dépôt GitHub (**Settings → Secrets and variables → Actions → New repository secret**) :

- `DOCKERHUB_USERNAME` : votre identifiant Docker Hub
- `DOCKERHUB_TOKEN` : un jeton d'accès Docker Hub

Après la première publication, remplacez ce paragraphe par les liens vers vos deux dépôts :
`https://hub.docker.com/r/<DOCKERHUB_USERNAME>/toolshare-frontend` et
`https://hub.docker.com/r/<DOCKERHUB_USERNAME>/toolshare-backend`.

## Données de démonstration

Les comptes suivants ont été créés dans la base locale (mot de passe = rôle + `1234!`) :

| Rôle | E-mail | Mot de passe |
| --- | --- | --- |
| Admin | `admin@toolshare.local` | `Admin1234!` |
| Manager | `manager@toolshare.local` | `Manager1234!` |
| Client | `client@toolshare.local` | `Client1234!` |

Magasin « Atelier Nord », deux matériels, et une réservation complète (créée → remise → retournée) sont également présents. Ces données vivent dans le volume MongoDB `mongo_data` et ne sont pas versionnées.

## Quelques précisions sur l'API

- Connexion : `POST /api/auth/login` renvoie `{token, user}` ; le token est envoyé ensuite dans `Authorization: Bearer <token>`.
- Les erreurs suivent la forme `{success: false, message: "…"}`.
- Statuts des réservations : `CONFIRMEE`, `EN_COURS`, `TERMINEE`, `ANNULEE`.
- La création de réservation envoie `{magasinId, materielId, dateDebut, dureeHeures}` ; le serveur calcule `dateFin`.
- Le retour envoie `{etatRetour, retardConstate}` ; un retard est détecté automatiquement si la date de fin prévue est dépassée, et le manager peut le corriger.
- Deux endpoints ont été ajoutés au backend pour le frontend : `GET /api/magasin/:id/materials` (catalogue public) et `POST /api/reservations/:id/handover` (remise manager).
