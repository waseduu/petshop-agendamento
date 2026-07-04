const { getDb } = require('../database');

class AgendamentoRepository {
  listar(filtros = {}) {
    const db = getDb();
    let query = `SELECT a.*, p.nome AS pet_nome, p.especie, p.raca, c.id AS cliente_id, c.nome AS tutor_nome, c.telefone AS tutor_telefone
      FROM agendamentos a
      JOIN pets p ON p.id = a.pet_id
      JOIN clientes c ON c.id = p.cliente_id
      WHERE 1=1`;
    const params = [];

    if (filtros.data_inicio) { query += ' AND a.data_hora >= ?'; params.push(`${filtros.data_inicio}T00:00:00`); }
    if (filtros.data_fim) { query += ' AND a.data_hora <= ?'; params.push(`${filtros.data_fim}T23:59:59`); }
    if (filtros.status) { query += ' AND a.status = ?'; params.push(filtros.status); }
    if (filtros.servico) { query += ' AND a.servico = ?'; params.push(filtros.servico); }
    if (filtros.nome) { query += ' AND (c.nome LIKE ? OR p.nome LIKE ?)'; params.push(`%${filtros.nome}%`, `%${filtros.nome}%`); }

    query += ' ORDER BY a.data_hora';
    return db.prepare(query).all(...params);
  }

  obterPorId(id) {
    return getDb().prepare(`SELECT a.*, p.nome AS pet_nome, p.especie, p.raca, c.id AS cliente_id, c.nome AS tutor_nome, c.telefone AS tutor_telefone
      FROM agendamentos a
      JOIN pets p ON p.id = a.pet_id
      JOIN clientes c ON c.id = p.cliente_id
      WHERE a.id = ?`).get(id);
  }

  criar({ pet_id, servico, data_hora, status, observacao }) {
    const db = getDb();
    const result = db.prepare('INSERT INTO agendamentos (pet_id, servico, data_hora, status, observacao) VALUES (?, ?, ?, ?, ?)')
      .run(pet_id, servico, data_hora, status || 'agendado', observacao || null);
    return { id: result.lastInsertRowid, pet_id, servico, data_hora, status: status || 'agendado', observacao: observacao || null };
  }

  atualizar(id, dados) {
    const db = getDb();
    const existente = this.obterPorId(id);
    if (!existente) return null;
    const atualizado = {
      pet_id: dados.pet_id || existente.pet_id,
      servico: dados.servico || existente.servico,
      data_hora: dados.data_hora || existente.data_hora,
      status: dados.status || existente.status,
      observacao: dados.observacao !== undefined ? dados.observacao : existente.observacao
    };
    db.prepare('UPDATE agendamentos SET pet_id = ?, servico = ?, data_hora = ?, status = ?, observacao = ? WHERE id = ?')
      .run(atualizado.pet_id, atualizado.servico, atualizado.data_hora, atualizado.status, atualizado.observacao, id);
    return { id, ...atualizado };
  }

  cancelar(id) {
    const existente = this.obterPorId(id);
    if (!existente) return null;
    if (existente.status === 'cancelado') return { conflict: true };
    getDb().prepare('UPDATE agendamentos SET status = ? WHERE id = ?').run('cancelado', id);
    return { id, status: 'cancelado' };
  }

  excluir(id) {
    const existente = this.obterPorId(id);
    if (!existente) return false;
    getDb().prepare('DELETE FROM agendamentos WHERE id = ?').run(id);
    return true;
  }

  verificarConflito(pet_id, data_hora) {
    return getDb().prepare('SELECT id FROM agendamentos WHERE pet_id = ? AND data_hora = ? AND status = ?')
      .get(pet_id, data_hora, 'agendado');
  }

  horariosOcupados(data, pet_id = null) {
    if (pet_id) {
      return getDb().prepare(`SELECT strftime('%H:%M', a.data_hora) as hora
        FROM agendamentos a
        WHERE date(a.data_hora) = ? AND a.status = 'agendado' AND (a.pet_id = ? OR a.pet_id IN (
          SELECT id FROM pets WHERE cliente_id = (SELECT cliente_id FROM pets WHERE id = ?)
        ))`).all(data, pet_id, pet_id);
    }
    return getDb().prepare(`SELECT strftime('%H:%M', a.data_hora) as hora
      FROM agendamentos a
      WHERE date(a.data_hora) = ? AND a.status = 'agendado'`).all(data);
  }

  proximos(limite = 5) {
    return getDb().prepare(`SELECT a.id, a.data_hora, a.servico, p.nome AS pet_nome, c.nome AS tutor_nome, c.telefone AS tutor_telefone
      FROM agendamentos a
      JOIN pets p ON p.id = a.pet_id
      JOIN clientes c ON c.id = p.cliente_id
      WHERE a.data_hora >= datetime('now') AND a.status = 'agendado'
      ORDER BY a.data_hora LIMIT ?`).all(limite);
  }

  totalPorServico(data_inicio, data_fim) {
    const db = getDb();
    let query = 'SELECT a.servico, COUNT(*) as total FROM agendamentos a';
    const params = [];
    if (data_inicio && data_fim) {
      query += ' WHERE a.data_hora >= ? AND a.data_hora <= ?';
      params.push(`${data_inicio}T00:00:00`, `${data_fim}T23:59:59`);
    }
    query += ' GROUP BY a.servico';
    return db.prepare(query).all(...params);
  }

  totalPorStatus(data_inicio, data_fim) {
    const db = getDb();
    let query = 'SELECT a.status, COUNT(*) as total FROM agendamentos a';
    const params = [];
    if (data_inicio && data_fim) {
      query += ' WHERE a.data_hora >= ? AND a.data_hora <= ?';
      params.push(`${data_inicio}T00:00:00`, `${data_fim}T23:59:59`);
    }
    query += ' GROUP BY a.status';
    return db.prepare(query).all(...params);
  }
}

module.exports = new AgendamentoRepository();
