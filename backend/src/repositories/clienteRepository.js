const { getDb } = require('../database');

class ClienteRepository {
  listar(filtros = {}) {
    const db = getDb();
    let query = 'SELECT * FROM clientes WHERE 1=1';
    const params = [];
    if (filtros.nome) { query += ' AND nome LIKE ?'; params.push(`%${filtros.nome}%`); }
    if (filtros.telefone) { query += ' AND telefone LIKE ?'; params.push(`%${filtros.telefone}%`); }
    query += ' ORDER BY nome';
    return db.prepare(query).all(...params);
  }

  obterPorId(id) {
    return getDb().prepare('SELECT * FROM clientes WHERE id = ?').get(id);
  }

  criar({ nome, telefone, email }) {
    const db = getDb();
    const result = db.prepare('INSERT INTO clientes (nome, telefone, email) VALUES (?, ?, ?)').run(nome, telefone, email || null);
    return { id: result.lastInsertRowid, nome, telefone, email: email || null };
  }

  atualizar(id, { nome, telefone, email }) {
    const db = getDb();
    const existente = this.obterPorId(id);
    if (!existente) return null;
    const dados = {
      nome: nome || existente.nome,
      telefone: telefone || existente.telefone,
      email: email !== undefined ? email : existente.email
    };
    db.prepare('UPDATE clientes SET nome = ?, telefone = ?, email = ? WHERE id = ?').run(dados.nome, dados.telefone, dados.email, id);
    return { id, ...dados };
  }

  excluir(id) {
    const existente = this.obterPorId(id);
    if (!existente) return false;
    getDb().prepare('DELETE FROM clientes WHERE id = ?').run(id);
    return true;
  }
}

module.exports = new ClienteRepository();
