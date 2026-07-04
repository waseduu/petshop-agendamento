const { getDb, clearAllTables, closeDb } = require('../src/database');

process.env.JWT_SECRET = 'test-secret-key';

let initialized = false;

function initDb() {
  if (initialized) return;
  getDb();
  initialized = true;
}

let cachedApp;
function getApp() {
  if (cachedApp) return cachedApp;
  cachedApp = require('../src/index');
  return cachedApp;
}

let cachedToken;
async function getToken() {
  if (cachedToken) return cachedToken;
  const app = getApp();
  const request = require('supertest');
  const res = await request(app)
    .post('/api/auth/register')
    .send({ nome: 'Teste', email: 'teste@test.com', senha: '123456' });
  cachedToken = res.body.token;
  return cachedToken;
}

let cachedClienteId;
let cachedPetId;
async function criarClienteEPet() {
  if (cachedClienteId && cachedPetId) return { clienteId: cachedClienteId, petId: cachedPetId };
  const app = getApp();
  const request = require('supertest');
  const token = await getToken();

  const c = await request(app)
    .post('/api/clientes')
    .set('Authorization', `Bearer ${token}`)
    .send({ nome: 'João', telefone: '11999999999' });
  cachedClienteId = c.body.id;

  const p = await request(app)
    .post('/api/pets')
    .set('Authorization', `Bearer ${token}`)
    .send({ nome: 'Rex', especie: 'cachorro', raca: 'Labrador', idade: 3, cliente_id: c.body.id });
  cachedPetId = p.body.id;

  return { clienteId: cachedClienteId, petId: cachedPetId };
}

module.exports = { getApp, getToken, criarClienteEPet, initDb, clearAllTables, closeDb };
