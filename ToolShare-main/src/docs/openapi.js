'use strict';

/**
 * Documentation OpenAPI 3.0 de l'API ToolShare.
 * Elle est servie par Swagger UI sur GET /api/docs et en JSON sur GET /api/docs.json.
 */
const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'API ToolShare',
    version: '1.0.0',
    description:
      'API REST de réservation de matériel multi-magasins. ' +
      'Les rôles sont Admin, Gestionnaire et Utilisateur. ' +
      'Les statuts de réservation sont CONFIRMEE, EN_COURS, TERMINEE et ANNULEE.',
  },
  servers: [
    { url: '/api', description: 'Serveur courant (proxy Vite/Nginx)' },
    { url: 'http://localhost:3000/api', description: 'Développement local' },
  ],
  tags: [
    { name: 'Installation', description: 'Premier démarrage de la plateforme' },
    { name: 'Authentification', description: 'Connexion et profil' },
    { name: 'Magasins', description: 'Gestion des magasins et catalogue' },
    { name: 'Utilisateurs', description: 'Comptes et rôles' },
    { name: 'Matériels', description: 'Parc matériel des magasins' },
    { name: 'Réservations', description: 'Réservation, remise, retour et planning' },
    { name: 'Emprunts', description: 'Suivi des emprunts en retard' },
    { name: 'Documentation', description: 'Contrat OpenAPI' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Jeton renvoyé par POST /auth/login.',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', example: 'Authentification requise.' },
        },
      },
      Success: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string' },
          data: {},
        },
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          nom: { type: 'string', example: 'Abirat' },
          prenom: { type: 'string', example: 'Khadija' },
          email: { type: 'string', format: 'email', example: 'admin@toolshare.local' },
          role: { type: 'string', enum: ['Admin', 'Gestionnaire', 'Utilisateur'] },
          magasinId: { type: 'string', nullable: true },
          isActive: { type: 'boolean', example: true },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'client@toolshare.local' },
          password: { type: 'string', format: 'password', example: 'Client1234!' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'JWT HS256 à envoyer dans Authorization.' },
          user: { $ref: '#/components/schemas/User' },
        },
      },
      Magasin: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          nom: { type: 'string', example: 'Atelier Nord' },
          adresse: { type: 'string', example: 'Zone industrielle, Safi' },
          site: { type: 'string', example: 'Safi' },
          isActive: { type: 'boolean', example: true },
        },
      },
      MagasinRequest: {
        type: 'object',
        required: ['nom', 'adresse', 'site'],
        properties: {
          nom: { type: 'string', example: 'Atelier Nord' },
          adresse: { type: 'string', example: 'Zone industrielle, Safi' },
          site: { type: 'string', example: 'Safi' },
        },
      },
      Materiel: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          reference: { type: 'string', example: 'MAT-001' },
          referenceKey: { type: 'string', example: 'mat-001' },
          nom: { type: 'string', example: 'Perceuse' },
          categorie: { type: 'string', example: 'Outil' },
          description: { type: 'string' },
          statut: { type: 'string', enum: ['DISPONIBLE', 'INDISPONIBLE'] },
          magasinId: { type: 'string' },
          isActive: { type: 'boolean', example: true },
        },
      },
      MaterielRequest: {
        type: 'object',
        required: ['reference', 'nom', 'categorie', 'magasinId'],
        properties: {
          reference: { type: 'string', example: 'MAT-002' },
          nom: { type: 'string', example: 'Scie circulaire' },
          categorie: { type: 'string', example: 'Outil' },
          description: { type: 'string' },
          magasinId: { type: 'string' },
        },
      },
      Reservation: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          userId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/User' }] },
          materielId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/Materiel' }] },
          magasinId: { oneOf: [{ type: 'string' }, { $ref: '#/components/schemas/Magasin' }] },
          dateDebut: { type: 'string', format: 'date-time' },
          dureeHeures: { type: 'integer', minimum: 1, example: 4 },
          dateFin: { type: 'string', format: 'date-time' },
          dateReelleSortie: { type: 'string', format: 'date-time', nullable: true },
          dateReelleDeReteur: { type: 'string', format: 'date-time', nullable: true },
          etatRetour: { type: 'string', enum: ['BON_ETAT', 'ENDOMMAGE'], nullable: true },
          retardConstate: { type: 'boolean', example: false },
          statut: {
            type: 'string',
            enum: ['CONFIRMEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'],
          },
          enRetard: {
            type: 'boolean',
            description: 'Champ calculé : vrai si la date de fin est dépassée et que l’emprunt n’est pas terminé.',
          },
        },
      },
      ReservationRequest: {
        type: 'object',
        required: ['magasinId', 'materielId', 'dateDebut', 'dureeHeures'],
        properties: {
          magasinId: { type: 'string' },
          materielId: { type: 'string' },
          dateDebut: { type: 'string', format: 'date-time' },
          dureeHeures: { type: 'integer', minimum: 1, example: 4 },
        },
      },
      ReturnRequest: {
        type: 'object',
        required: ['etatRetour'],
        properties: {
          etatRetour: { type: 'string', enum: ['BON_ETAT', 'ENDOMMAGE'] },
          retardConstate: { type: 'boolean', default: false },
        },
      },
      UserCreateRequest: {
        type: 'object',
        required: ['nom', 'prenom', 'email', 'password', 'role'],
        properties: {
          nom: { type: 'string', example: 'Abirat' },
          prenom: { type: 'string', example: 'Khadija' },
          email: { type: 'string', format: 'email', example: 'nouveau@toolshare.local' },
          password: { type: 'string', format: 'password', example: 'MotDePasse1234!' },
          role: { type: 'string', enum: ['Admin', 'Gestionnaire', 'Utilisateur'] },
          magasinId: { type: 'string', description: 'Obligatoire pour le rôle Gestionnaire.' },
        },
      },
    },
    responses: {
      Unauthorized: {
        description: 'Jeton absent, invalide ou expiré.',
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/Error' } },
        },
      },
      Forbidden: {
        description: 'Rôle ou périmètre magasin insuffisant.',
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/Error' } },
        },
      },
      NotFound: {
        description: 'Ressource introuvable.',
        content: {
          'application/json': { schema: { $ref: '#/components/schemas/Error' } },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Documentation'],
        summary: 'État du service et de MongoDB',
        responses: {
          200: {
            description: 'Service joignable',
            content: {
              'application/json': {
                example: { status: 'ok', database: 'connected' },
              },
            },
          },
        },
      },
    },
    '/docs': {
      get: {
        tags: ['Documentation'],
        summary: 'Interface Swagger UI',
        responses: { 200: { description: 'Page HTML Swagger UI' } },
      },
    },
    '/docs.json': {
      get: {
        tags: ['Documentation'],
        summary: 'Contrat OpenAPI au format JSON',
        responses: { 200: { description: 'Document OpenAPI 3.0' } },
      },
    },
    '/installation/status': {
      get: {
        tags: ['Installation'],
        summary: 'Indique si le premier administrateur existe déjà',
        responses: {
          200: {
            description: 'Statut d’installation',
            content: {
              'application/json': {
                example: { success: true, isInstalled: false },
              },
            },
          },
        },
      },
    },
    '/installation': {
      post: {
        tags: ['Installation'],
        summary: 'Crée le premier compte Admin (une seule fois)',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nom', 'prenom', 'email', 'password'],
                properties: {
                  nom: { type: 'string' },
                  prenom: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', format: 'password' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Administrateur créé' },
          400: { description: 'Données invalides ou plateforme déjà installée' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Authentification'],
        summary: 'Connexion et obtention du JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } },
          },
        },
        responses: {
          200: {
            description: 'Connexion réussie',
            content: {
              'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } },
            },
          },
          401: { description: 'Identifiants invalides' },
        },
      },
    },
    '/auth/profile': {
      get: {
        tags: ['Authentification'],
        summary: 'Profil de l’utilisateur connecté',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Profil',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { user: { $ref: '#/components/schemas/User' } },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      put: {
        tags: ['Authentification'],
        summary: 'Modifie son propre profil',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Profil modifié' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/users': {
      get: {
        tags: ['Utilisateurs'],
        summary: 'Liste les comptes visibles (Admin : tous, Gestionnaire : son magasin)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Liste des comptes',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/User' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
      post: {
        tags: ['Utilisateurs'],
        summary: 'Crée un compte (Admin ou Gestionnaire)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/UserCreateRequest' } },
          },
        },
        responses: {
          201: { description: 'Compte créé' },
          400: { description: 'Données invalides' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/users/{id}/deactivate': {
      patch: {
        tags: ['Utilisateurs'],
        summary: 'Désactive un compte (Admin uniquement)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Compte désactivé' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/magasin': {
      get: {
        tags: ['Magasins'],
        summary: 'Liste tous les magasins',
        responses: { 200: { description: 'Liste des magasins' } },
      },
      post: {
        tags: ['Magasins'],
        summary: 'Crée un magasin',
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/MagasinRequest' } },
          },
        },
        responses: {
          201: { description: 'Magasin créé' },
          400: { description: 'Données invalides' },
        },
      },
    },
    '/magasin/active': {
      get: {
        tags: ['Magasins'],
        summary: 'Liste les magasins actifs (catalogue client)',
        responses: {
          200: {
            description: 'Magasins actifs',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Magasin' } },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/magasin/{id}': {
      get: {
        tags: ['Magasins'],
        summary: 'Détail d’un magasin',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Magasin' },
          400: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Magasins'],
        summary: 'Modifie un magasin',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Magasin modifié' } },
      },
      delete: {
        tags: ['Magasins'],
        summary: 'Désactive un magasin',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Magasin désactivé' } },
      },
    },
    '/magasin/{id}/materials': {
      get: {
        tags: ['Magasins'],
        summary: 'Catalogue des matériels actifs d’un magasin',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: {
            description: 'Matériels du magasin',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Materiel' } },
                  },
                },
              },
            },
          },
          400: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/magasin/{id}/gestionnaire': {
      patch: {
        tags: ['Magasins'],
        summary: 'Affecte un gestionnaire au magasin',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['managerId'],
                properties: { managerId: { type: 'string' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Gestionnaire affecté' },
          400: { description: 'Rôle ou magasin invalide' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/materials': {
      get: {
        tags: ['Matériels'],
        summary: 'Liste le matériel (Admin : tous, Gestionnaire : son magasin)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'isActive', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: {
          200: { description: 'Liste du matériel' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Matériels'],
        summary: 'Crée un matériel',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/MaterielRequest' } },
          },
        },
        responses: {
          201: { description: 'Matériel créé' },
          400: { description: 'Données invalides' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/materials/{id}': {
      get: {
        tags: ['Matériels'],
        summary: 'Détail d’un matériel',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Matériel' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      put: {
        tags: ['Matériels'],
        summary: 'Modifie un matériel',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Matériel modifié' } },
      },
      delete: {
        tags: ['Matériels'],
        summary: 'Désactive un matériel',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Matériel désactivé' } },
      },
    },
    '/materials/{id}/activation': {
      patch: {
        tags: ['Matériels'],
        summary: 'Active ou désactive un matériel',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['isActive'],
                properties: { isActive: { type: 'boolean' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Statut modifié' },
          400: { description: 'Seul isActive est accepté' },
        },
      },
    },
    '/reservations': {
      post: {
        tags: ['Réservations'],
        summary: 'Crée une réservation pour l’utilisateur connecté',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ReservationRequest' } },
          },
        },
        responses: {
          201: { description: 'Réservation créée' },
          400: { description: 'Champs manquants ou date invalide' },
          409: { description: 'Matériel déjà réservé sur ce créneau' },
        },
      },
      get: {
        tags: ['Réservations'],
        summary: 'Liste les réservations (Admin / Gestionnaire)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'statut', in: 'query', schema: { type: 'string', enum: ['CONFIRMEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'] } },
          { name: 'magasinId', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Liste des réservations' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/reservations/my': {
      get: {
        tags: ['Réservations'],
        summary: 'Liste les réservations de l’utilisateur connecté',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Mes réservations',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Reservation' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
    '/reservations/planning': {
      get: {
        tags: ['Réservations'],
        summary: 'Données du planning / Gantt (Admin / Gestionnaire)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'from', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'to', in: 'query', schema: { type: 'string', format: 'date-time' } },
          { name: 'magasinId', in: 'query', schema: { type: 'string' } },
        ],
        responses: {
          200: { description: 'Réservations du planning avec matériel et client' },
          400: { description: 'Dates invalides' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
    '/reservations/{id}': {
      get: {
        tags: ['Réservations'],
        summary: 'Détail d’une réservation',
        description: 'Un client ne voit que ses réservations, un gestionnaire seulement celles de son magasin.',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Réservation détaillée' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      delete: {
        tags: ['Réservations'],
        summary: 'Annule une réservation confirmée du client connecté',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Réservation annulée' },
          400: { description: 'Annulation impossible (date passée, statut ou propriétaire)' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/reservations/{id}/handover': {
      post: {
        tags: ['Réservations'],
        summary: 'Enregistre la remise du matériel (Admin / Gestionnaire)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          200: { description: 'Remise enregistrée, statut EN_COURS' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/reservations/{id}/return': {
      post: {
        tags: ['Réservations'],
        summary: 'Enregistre le retour et remet le matériel en stock',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': { schema: { $ref: '#/components/schemas/ReturnRequest' } },
          },
        },
        responses: {
          200: { description: 'Retour enregistré, statut TERMINEE' },
          400: { description: 'etatRetour manquant ou invalide' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },
    '/borrowings/overdue': {
      get: {
        tags: ['Emprunts'],
        summary: 'Liste les emprunts en retard (Admin / Gestionnaire)',
        description: 'Réservations CONFIRMEE ou EN_COURS dont la date de fin est dépassée.',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Emprunts en retard',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Reservation' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },
  },
};

module.exports = openapi;
