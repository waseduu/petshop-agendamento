const request = require('supertest');
const { getApp, initDb } = require('./setup');

describe('Auth', () => {
  let app;

  beforeAll(() => {
    initDb();
    app = getApp();
  });

  it('deve registrar um novo usuário', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Admin', email: 'admin@test.com', senha: '123456' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.usuario.nome).toBe('Admin');
  });

  it('deve rejeitar email duplicado', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Admin', email: 'duplicado@test.com', senha: '123456' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ nome: 'Admin2', email: 'duplicado@test.com', senha: '123456' });

    expect(res.status).toBe(400);
    expect(res.body.erro).toBe('Email já cadastrado');
  });

  it('deve fazer login com credenciais válidas', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ nome: 'User', email: 'user@test.com', senha: '123456' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', senha: '123456' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
  });

  it('deve rejeitar login com senha errada', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', senha: 'senha_errada' });

    expect(res.status).toBe(401);
    expect(res.body.erro).toBe('Credenciais inválidas');
  });

  it('deve exigir campos obrigatórios no registro', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@test.com' });

    expect(res.status).toBe(400);
    expect(res.body.erro).toBe('Todos os campos são obrigatórios');
  });
});
