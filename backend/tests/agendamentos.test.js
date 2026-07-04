const request = require('supertest');
const { getApp, getToken, criarClienteEPet, initDb } = require('./setup');

describe('Agendamentos', () => {
  let app, token, petId;

  beforeAll(async () => {
    initDb();
    app = getApp();
    token = await getToken();
    const data = await criarClienteEPet();
    petId = data.petId;
  });

  function amanha() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }

  it('deve criar agendamento', async () => {
    const res = await request(app)
      .post('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({ pet_id: petId, servico: 'banho', data_hora: `${amanha()}T09:00:00` });

    expect(res.status).toBe(201);
    expect(res.body.servico).toBe('banho');
    expect(res.body.status).toBe('agendado');
  });

  it('deve rejeitar agendamento em data passada', async () => {
    const res = await request(app)
      .post('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({ pet_id: petId, servico: 'tosa', data_hora: '2020-01-01T09:00:00' });

    expect(res.status).toBe(400);
    expect(res.body.erro).toBe('Data deve ser futura');
  });

  it('deve rejeitar conflito de horário', async () => {
    const data = `${amanha()}T14:00:00`;
    await request(app)
      .post('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({ pet_id: petId, servico: 'banho', data_hora: data });

    const res = await request(app)
      .post('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({ pet_id: petId, servico: 'tosa', data_hora: data });

    expect(res.status).toBe(400);
    expect(res.body.erro).toBe('Este pet já possui um agendamento neste horário');
  });

  it('deve rejeitar serviço inválido', async () => {
    const res = await request(app)
      .post('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({ pet_id: petId, servico: 'corte_unha', data_hora: `${amanha()}T10:00:00` });

    expect(res.status).toBe(400);
    expect(res.body.erro).toBe('Invalid enum value. Expected \'banho\' | \'tosa\' | \'consulta\', received \'corte_unha\'');
  });

  it('deve listar agendamentos', async () => {
    const res = await request(app)
      .get('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('deve cancelar agendamento', async () => {
    const a = await request(app)
      .post('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({ pet_id: petId, servico: 'consulta', data_hora: `${amanha()}T16:00:00` });

    const res = await request(app)
      .patch(`/api/agendamentos/${a.body.id}/cancelar`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelado');
  });

  it('não deve cancelar agendamento já cancelado', async () => {
    const a = await request(app)
      .post('/api/agendamentos')
      .set('Authorization', `Bearer ${token}`)
      .send({ pet_id: petId, servico: 'banho', data_hora: `${amanha()}T17:00:00` });

    await request(app)
      .patch(`/api/agendamentos/${a.body.id}/cancelar`)
      .set('Authorization', `Bearer ${token}`);

    const res = await request(app)
      .patch(`/api/agendamentos/${a.body.id}/cancelar`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });

  it('deve buscar por nome do tutor ou pet', async () => {
    const res = await request(app)
      .get('/api/agendamentos?nome=Rex')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
  });

  it('deve consultar horários disponíveis', async () => {
    const res = await request(app)
      .get(`/api/disponibilidade?data=${amanha()}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('horarios_disponiveis');
    expect(res.body).toHaveProperty('horarios_ocupados');
    expect(res.body.total_disponivel).toBeGreaterThan(0);
  });

  it('deve filtrar agendamentos por período', async () => {
    const res = await request(app)
      .get(`/api/agendamentos?data_inicio=${amanha()}&data_fim=${amanha()}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
  });

  it('deve exportar CSV', async () => {
    const res = await request(app)
      .get('/api/export/csv')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('csv');
  });

  it('deve consultar dashboard', async () => {
    const res = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('totalAgendamentos');
    expect(res.body).toHaveProperty('totalClientes');
    expect(res.body).toHaveProperty('totalPets');
    expect(res.body).toHaveProperty('proximos');
  });
});
