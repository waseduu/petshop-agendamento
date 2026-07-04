const request = require('supertest');
const { getApp, getToken, initDb } = require('./setup');

describe('Clientes', () => {
  let app, token;

  beforeAll(async () => {
    initDb();
    app = getApp();
    token = await getToken();
  });

  it('deve criar um cliente', async () => {
    const res = await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Maria', telefone: '11988888888', email: 'maria@email.com' });

    expect(res.status).toBe(201);
    expect(res.body.nome).toBe('Maria');
  });

  it('deve rejeitar cliente sem nome', async () => {
    const res = await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${token}`)
      .send({ telefone: '11977777777' });

    expect(res.status).toBe(400);
  });

  it('deve listar clientes', async () => {
    await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Ana', telefone: '11966666666' });

    const res = await request(app)
      .get('/api/clientes')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('deve buscar cliente por nome', async () => {
    await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Carlos', telefone: '11955555555' });

    const res = await request(app)
      .get('/api/clientes?nome=Carlos')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body[0].nome).toBe('Carlos');
  });

  it('deve atualizar cliente', async () => {
    const c = await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Pedro', telefone: '11944444444' });

    const res = await request(app)
      .put(`/api/clientes/${c.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Pedro Atualizado' });

    expect(res.status).toBe(200);
    expect(res.body.nome).toBe('Pedro Atualizado');
  });

  it('deve excluir cliente', async () => {
    const c = await request(app)
      .post('/api/clientes')
      .set('Authorization', `Bearer ${token}`)
      .send({ nome: 'Excluir', telefone: '11933333333' });

    const res = await request(app)
      .delete(`/api/clientes/${c.body.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
  });

  it('deve retornar 404 ao buscar cliente inexistente', async () => {
    const res = await request(app)
      .get('/api/clientes/99999')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });

  it('deve rejeitar requisição sem token', async () => {
    const res = await request(app).get('/api/clientes');
    expect(res.status).toBe(401);
  });
});
