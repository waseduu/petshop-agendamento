const db = require('./db');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'petshop-secret';
const reminderCache = new Set();

function loginUser(email, password) {
  if (email === 'admin@petshop.com' && password === 'petshop123') {
    const token = jwt.sign({ sub: 'admin', email }, JWT_SECRET, { expiresIn: '8h' });
    return { token };
  }

  throw new Error('Credenciais inválidas');
}

function listClients() {
  return db.prepare('SELECT * FROM clients ORDER BY nome ASC').all();
}

function createClient({ nome, telefone, email }) {
  const stmt = db.prepare('INSERT INTO clients (nome, telefone, email) VALUES (?, ?, ?)');
  const result = stmt.run(nome, telefone, email);
  return db.prepare('SELECT * FROM clients WHERE id = ?').get(result.lastInsertRowid);
}

function listPets() {
  return db.prepare(`
    SELECT p.*, c.nome AS cliente_nome
    FROM pets p
    JOIN clients c ON c.id = p.cliente_id
    ORDER BY p.nome ASC
  `).all();
}

function createPet({ nome, especie, raca, idade, cliente_id }) {
  const stmt = db.prepare(`
    INSERT INTO pets (nome, especie, raca, idade, cliente_id)
    VALUES (?, ?, ?, ?, ?)
  `);
  const result = stmt.run(nome, especie, raca, Number(idade), Number(cliente_id));
  return db.prepare(`
    SELECT p.*, c.nome AS cliente_nome
    FROM pets p
    JOIN clients c ON c.id = p.cliente_id
    WHERE p.id = ?
  `).get(result.lastInsertRowid);
}

function getAppointments(filters = {}) {
  let query = `
    SELECT a.*, p.nome AS pet_nome, p.especie, p.raca, c.nome AS cliente_nome
    FROM agendamentos a
    JOIN pets p ON p.id = a.pet_id
    JOIN clients c ON c.id = p.cliente_id
    WHERE 1 = 1
  `;
  const params = [];

  if (filters.start) {
    query += ' AND a.data_hora >= ?';
    params.push(filters.start);
  }

  if (filters.end) {
    query += ' AND a.data_hora <= ?';
    params.push(filters.end);
  }

  if (filters.status) {
    query += ' AND a.status = ?';
    params.push(filters.status);
  }

  if (filters.search) {
    query += ' AND (c.nome LIKE ? OR p.nome LIKE ?)';
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  query += ' ORDER BY a.data_hora ASC';
  return db.prepare(query).all(...params);
}

function createAppointment({ pet_id, servico, data_hora }) {
  const pet = db.prepare('SELECT * FROM pets WHERE id = ?').get(Number(pet_id));
  if (!pet) {
    throw new Error('Pet não encontrado');
  }

  const appointmentDate = new Date(data_hora);
  if (Number.isNaN(appointmentDate.getTime())) {
    throw new Error('Data inválida');
  }

  if (appointmentDate < new Date()) {
    throw new Error('Não é possível agendar para uma data passada');
  }

  const existing = db.prepare(`
    SELECT id FROM agendamentos
    WHERE pet_id = ? AND data_hora = ? AND status != 'cancelado'
  `).get(Number(pet_id), data_hora);

  if (existing) {
    throw new Error('Este pet já possui um agendamento neste horário');
  }

  const stmt = db.prepare(`
    INSERT INTO agendamentos (pet_id, servico, data_hora, status)
    VALUES (?, ?, ?, 'agendado')
  `);
  const result = stmt.run(Number(pet_id), servico, data_hora);
  return getAppointmentById(result.lastInsertRowid);
}

function getAppointmentById(id) {
  return db.prepare(`
    SELECT a.*, p.nome AS pet_nome, p.especie, p.raca, c.nome AS cliente_nome
    FROM agendamentos a
    JOIN pets p ON p.id = a.pet_id
    JOIN clients c ON c.id = p.cliente_id
    WHERE a.id = ?
  `).get(Number(id));
}

function cancelAppointment(id) {
  const updated = db.prepare(`
    UPDATE agendamentos
    SET status = 'cancelado'
    WHERE id = ? AND status != 'cancelado'
  `).run(Number(id));

  if (updated.changes === 0) {
    throw new Error('Agendamento não encontrado ou já cancelado');
  }

  return getAppointmentById(id);
}

function getAvailability(date) {
  const slots = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  const start = `${date}T00:00:00`;
  const end = `${date}T23:59:59`;
  const taken = db.prepare(`
    SELECT strftime('%H:%M', data_hora) AS hora
    FROM agendamentos
    WHERE status != 'cancelado' AND data_hora >= ? AND data_hora <= ?
  `).all(start, end);
  const occupied = new Set(taken.map((row) => row.hora));
  return slots.filter((slot) => !occupied.has(slot));
}

function getDashboard() {
  const total = db.prepare('SELECT COUNT(*) AS total FROM agendamentos').get().total;
  const agendados = db.prepare("SELECT COUNT(*) AS total FROM agendamentos WHERE status = 'agendado'").get().total;
  const cancelados = db.prepare("SELECT COUNT(*) AS total FROM agendamentos WHERE status = 'cancelado'").get().total;
  const byService = db.prepare(`
    SELECT servico, COUNT(*) AS total
    FROM agendamentos
    GROUP BY servico
    ORDER BY total DESC
  `).all();
  return { total, agendados, cancelados, byService };
}

function exportAppointmentsCsv() {
  const appointments = getAppointments();
  const rows = [['id', 'cliente', 'pet', 'servico', 'data_hora', 'status']];
  appointments.forEach((appointment) => {
    rows.push([appointment.id, appointment.cliente_nome, appointment.pet_nome, appointment.servico, appointment.data_hora, appointment.status]);
  });
  return rows.map((row) => row.join(',')).join('\n');
}

function sendWhatsAppReminder(appointmentId) {
  const appointment = getAppointmentById(appointmentId);
  if (!appointment) {
    throw new Error('Agendamento não encontrado');
  }

  const message = `Olá ${appointment.cliente_nome}, este é um lembrete de que ${appointment.pet_nome} tem ${appointment.servico} em ${appointment.data_hora}.`;
  console.log(`[WhatsApp] ${message}`);
  return { sent: true, message };
}

function scheduleReminders() {
  setInterval(() => {
    const now = Date.now();
    const appointments = getAppointments({ status: 'agendado' });
    appointments.forEach((appointment) => {
      const appointmentDate = new Date(appointment.data_hora).getTime();
      const diff = appointmentDate - now;
      if (diff > 0 && diff <= 24 * 60 * 60 * 1000 && !reminderCache.has(appointment.id)) {
        sendWhatsAppReminder(appointment.id);
        reminderCache.add(appointment.id);
      }
    });
  }, 60 * 60 * 1000);
}

module.exports = {
  loginUser,
  listClients,
  createClient,
  listPets,
  createPet,
  getAppointments,
  createAppointment,
  cancelAppointment,
  getAvailability,
  getDashboard,
  exportAppointmentsCsv,
  sendWhatsAppReminder,
  scheduleReminders,
};
