'use strict';

const { before, after, test, describe } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

let server;
let baseUrl;

describe('Swagger / OpenAPI', () => {
  before(async () => {
    const app = require('../../src/app');
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  test('GET /api/docs.json renvoie un contrat OpenAPI 3.0 complet', async () => {
    const response = await fetch(`${baseUrl}/api/docs.json`);
    assert.equal(response.status, 200);

    const spec = await response.json();
    assert.equal(spec.openapi, '3.0.3');
    assert.equal(spec.info.title, 'API ToolShare');
    assert.ok(spec.paths['/auth/login']);
    assert.ok(spec.paths['/reservations/{id}']);
    assert.ok(spec.paths['/reservations/planning']);
    assert.ok(spec.paths['/borrowings/overdue']);
    assert.ok(spec.components.schemas.Reservation);
    assert.ok(spec.components.securitySchemes.bearerAuth);
  });

  test('GET /api/docs sert l’interface Swagger UI', async () => {
    const response = await fetch(`${baseUrl}/api/docs/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    const html = await response.text();
    assert.match(html, /swagger-ui/i);
  });

  test('GET /api/health répond comme la route racine /health', async () => {
    const apiResponse = await fetch(`${baseUrl}/api/health`);
    assert.equal(apiResponse.status, 200);
    assert.equal((await apiResponse.json()).status, 'ok');

    const rootResponse = await fetch(`${baseUrl}/health`);
    assert.equal(rootResponse.status, 200);
    assert.equal((await rootResponse.json()).status, 'ok');
  });
});
