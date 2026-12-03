# ToolShare — frontend React

Application de réservation de matériel entre magasins. Ce dossier contient le **frontend React** ; l'API REST se trouve dans `ToolShare-main/`.

## Stack

- React 18 + Hooks, React Router 6
- Axios (appels API) et TanStack Query (cache, chargement, erreurs)
- Context API pour la session utilisateur
- Redux Toolkit pour les filtres partagés du back-office (bonus)
- CSS pur avec variables
- Jest + React Testing Library pour les tests
- Vite en développement, Nginx + Docker en production
- GitHub Actions pour la CI/CD, Docker Hub et Render (bonus)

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
| `npm test -- --runInBand` | Tests frontend (39 tests, 13 fichiers) |
| `npm test --prefix ToolShare-main` | Tests backend (155 tests, 2 ignorés) |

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
  pages/          Écrans publics, client, manager et admin (dont PlanningPage)
  services/       Appels Axios et clés du cache React Query
  store/          Store Redux Toolkit et slice des filtres back-office
  styles/         Variables CSS et styles globaux
  utils/          Rôles, libellés, dates, helpers d'API
  App.jsx         Routes de l'application
  main.jsx        Point d'entrée + QueryClientProvider + Provider Redux
```

## Docker (production)

```bash
cp .env.example .env
# Renseignez JWT_SECRET dans .env
docker compose up --build
```

Le site est alors disponible sur **http://localhost:8080**. Nginx sert React et relie `/api` au conteneur `backend` (variable `BACKEND_URL`, `http://backend:3000` par défaut). Les données MongoDB sont conservées dans le volume `mongo_data`.

Pour un hébergement Docker hors Compose, définissez `BACKEND_URL` avec l'URL publique de l'API : le template Nginx est substitué au démarrage du conteneur.

## CI/CD

Le workflow `.github/workflows/ci-cd.yml` contient quatre jobs :

| Job | Vérifications |
| --- | --- |
| `quality` | `npm ci`, lint, 39 tests frontend, build |
| `backend` | `npm ci`, 155 tests API dans `ToolShare-main/` |
| `publish` | Publication sur Docker Hub (uniquement sur `main`, après les deux jobs ci-dessus) |
| `deploy` | Déclenchement des deploy hooks Render (uniquement sur `main`, après publication) |

Chaque image est publiée avec **deux tags** : `latest` et le hash du commit (`github.sha`), ce qui permet de revenir à une version précise.

Images publiées :

- https://hub.docker.com/r/abiratkhadija/toolshare-frontend
- https://hub.docker.com/r/abiratkhadija/toolshare-backend

Ajoutez ces *secrets* dans les paramètres du dépôt GitHub (**Settings → Secrets and variables → Actions → New repository secret**) :

- `DOCKERHUB_USERNAME` : votre identifiant Docker Hub
- `DOCKERHUB_TOKEN` : un jeton d'accès Docker Hub
- `RENDER_BACKEND_DEPLOY_HOOK` : deploy hook du service backend Render (bonus)
- `RENDER_FRONTEND_DEPLOY_HOOK` : deploy hook du site statique Render (bonus)

## Bonus réalisés

### Redux Toolkit

Le store `src/store/index.js` contient une slice `reservationFilters` avec des actions (`setManagerStatut`, `setAdminMagasinId`, …) et des sélecteurs. Les filtres des écrans Manager et Admin sont ainsi conservés quand on change de page. TanStack Query reste utilisé pour le cache des données distantes et Context API pour la session : Redux ne remplace pas ces outils, il complète l'état global d'interface.

### Planning / Gantt et emprunts en retard

- Page **Planning** accessible au Manager (`/manager/planning`) et à l'Admin (`/admin/planning`) : barres Gantt colorées par statut, échelle de dates et liste des emprunts en retard.
- API : `GET /api/reservations/planning` (filtres `from`, `to`, `magasinId`) et `GET /api/borrowings/overdue`.
- Détail : `GET /api/reservations/:id` respecte le périmètre (client propriétaire, gestionnaire de son magasin, admin global).

### Swagger / OpenAPI

L'API est documentée avec OpenAPI 3.0 :

- Interface interactive : **http://localhost:3000/api/docs**
- Contrat JSON : **http://localhost:3000/api/docs.json**

En Docker, passez par le proxy : **http://localhost:8080/api/docs**.

### Déploiement automatique Render

Le fichier `render.yaml` décrit :

- un service Docker `toolshare-backend` (MongoDB Atlas via `MONGO_URI`, secret JWT généré, `CORS_ORIGIN`) ;
- un site statique `toolshare-frontend` construit avec Vite (`VITE_API_URL` vers l'API publique), avec réécriture SPA `/* → /index.html` pour que les routes fonctionnent après actualisation.

Procédure :

1. Pousser le dépôt sur GitHub, puis dans Render choisir **New → Blueprint** et sélectionner `render.yaml`.
2. Renseigner `MONGO_URI` (chaîne MongoDB Atlas) dans les variables du backend.
3. Si les noms `toolshare-backend` / `toolshare-frontend` sont déjà pris, adapter les URLs dans `render.yaml` et dans `CORS_ORIGIN`.
4. Copier les deux **Deploy Hook** Render dans les secrets GitHub indiqués ci-dessus.
5. Après un push sur `main`, la pipeline attend le succès de la CI et de la publication Docker Hub, puis déclenche les deux déploiements.

Sans compte Render configuré, les jobs `publish` et `deploy` restent valides : `deploy` ignore simplement les hooks absents. L'URL publique dépend donc du compte Render utilisé.

> Si Render demande une carte bancaire, vérifie d'abord que le plan choisi est bien **Free** et non **Starter** : les deux services du `render.yaml` sont déjà déclarés en `plan: free`. Si l'inscription exige malgré tout une carte, ce challenge facultatif reste non réalisé : le rendu obligatoire s'arrête à la publication des deux images sur Docker Hub, déjà effectuée. Pour une démonstration publique temporaire sans hébergement payant, tu peux exposer la pile locale avec un tunnel, par exemple `npx localtunnel --port 8080`, tant que l'ordinateur reste allumé.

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
- Endpoints ajoutés au backend : `GET /api/magasin/:id/materials` (catalogue public), `POST /api/reservations/:id/handover` (remise manager), `GET /api/reservations/:id`, `GET /api/reservations/planning` et `GET /api/borrowings/overdue`.
- Documentation interactive complète : `GET /api/docs` (Swagger UI) et `GET /api/docs.json` (OpenAPI 3.0).
- CORS : désactivé par défaut (même origine via Vite/Nginx). Sur Render, `CORS_ORIGIN` autorise uniquement l'origine du frontend.
