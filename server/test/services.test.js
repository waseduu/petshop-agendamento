const test = require('node:test');
const assert = require('node:assert/strict');
const { createClient, createPet, createAppointment, cancelAppointment, getAvailability } = require('../src/services');

function resetData() {
  const db = require('../src/db');
  db.exec('DELETE FROM agendamentos; DELETE FROM pets; DELETE FROM clients;');
}

test('deve impedir agendamento em horário duplicado para o mesmo pet', () => {
  resetData();
  const cliente = createClient({ nome: 'Ana', telefone: '99999', email: 'ana@email.com' });
  const pet = createPet({ nome: 'Rex', especie: 'Cachorro', raca: 'Vira-lata', idade: 3, cliente_id: cliente.id });
  createAppointment({ pet_id: pet.id, servico: 'Banho', data_hora: '2026-07-10T08:00:00' });
  assert.throws(() => createAppointment({ pet_id: pet.id, servico: 'Tosa', data_hora: '2026-07-10T08:00:00' }), /Este pet já possui/);
});

test('deve retornar horários disponíveis para um dia', () => {
  resetData();
  const cliente = createClient({ nome: 'Bia', telefone: '88888', email: 'bia@email.com' });
  const pet = createPet({ nome: 'Mia', especie: 'Gato', raca: 'Siamês', idade: 2, cliente_id: cliente.id });
  createAppointment({ pet_id: pet.id, servico: 'Consulta', data_hora: '2026-07-11T08:00:00' });
  const availability = getAvailability('2026-07-11');
  assert.ok(availability.includes('09:00'));
  assert.ok(!availability.includes('08:00'));
});

test('deve cancelar agendamento', () => {
  resetData();
  const cliente = createClient({ nome: 'Caio', telefone: '77777', email: 'caio@email.com' });
  const pet = createPet({ nome: 'Luna', especie: 'Cachorro', raca: 'Poodle', idade: 4, cliente_id: cliente.id });
  const appointment = createAppointment({ pet_id: pet.id, servico: 'Tosa', data_hora: '2026-07-12T10:00:00' });
  const cancelled = cancelAppointment(appointment.id);
  assert.equal(cancelled.status, 'cancelado');
});
