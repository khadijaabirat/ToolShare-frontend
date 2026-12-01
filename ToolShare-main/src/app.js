'use strict';

const express = require('express');
const mongoose = require('mongoose');
const swaggerUi = require('swagger-ui-express');
const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const openapi = require('./docs/openapi');

const app = express();

// CORS optionnel : utile quand le frontend est hébergé séparément (Render).
// Sans CORS_ORIGIN, le comportement reste inchangé : même origine via Nginx/Vite.
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
  }
  return next();
});

app.use(express.json({ limit: '10kb' }));

// La route est disponible à la racine et sous /api pour correspondre
// au serveur déclaré dans OpenAPI (Swagger UI appelle /api/health).
app.get(['/health', '/api/health'], (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// Documentation interactive : http://localhost:3000/api/docs
// Le JSON brut reste accessible pour les outils (Postman, génération de client).
app.get('/api/docs.json', (req, res) => res.json(openapi));
app.use(
  '/api/docs',
  swaggerUi.serve,
  swaggerUi.setup(openapi, { customSiteTitle: 'API ToolShare' }),
);

app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route non trouvée' });
});

app.use(errorHandler);

module.exports = app;
