const { getDb } = require('../database');

class PetRepository {
  listar(filtros = {}) {
    const db = getDb();
    let query = `SELECT p.*, c.nome AS cliente_nome, c.telefone AS cliente_telefone
      FROM pets p JOIN clientes c ON c.id = p.cliente_id WHERE 1=1`;
    const params = [];
    if (filtros.nome) { query += ' AND p.nome LIKE ?'; params.push(`%${filtros.nome}%`); }
    if (filtros.cliente_id) { query += ' AND p.cliente_id = ?'; params.push(filtros.cliente_id); }
    query += ' ORDER BY p.nome';
    return db.prepare(query).all(...params);
  }

  obterPorId(id) {
    return getDb().prepare(`SELECT p.*, c.nome AS cliente_nome
      FROM pets p JOIN clientes c ON c.id = p.cliente_id WHERE p.id = ?`).get(id);
  }

  porCliente(clienteId) {
    return getDb().prepare('SELECT * FROM pets WHERE cliente_id = ? ORDER BY nome').all(clienteId);
  }

  criar({ nome, especie, raca, idade, cliente_id }) {
    const db = getDb();
    const result = db.prepare('INSERT INTO pets (nome, especie, raca, idade, cliente_id) VALUES (?, ?, ?, ?, ?)')
      .run(nome, especie, raca || null, idade || null, cliente_id);
    return { id: result.lastInsertRowid, nome, especie, raca: raca || null, idade: idade || null, cliente_id };
  }

  atualizar(id, dados) {
    const db = getDb();
    const existente = this.obterPorId(id);
    if (!existente) return null;
    const atualizado = {
      nome: dados.nome || existente.nome,
      especie: dados.especie || existente.especie,
      raca: dados.raca !== undefined ? dados.raca : existente.raca,
      idade: dados.idade !== undefined ? dados.idade : existente.idade,
      cliente_id: dados.cliente_id || existente.cliente_id
    };
    db.prepare('UPDATE pets SET nome = ?, especie = ?, raca = ?, idade = ?, cliente_id = ? WHERE id = ?')
      .run(atualizado.nome, atualizado.especie, atualizado.raca, atualizado.idade, atualizado.cliente_id, id);
    return { id, ...atualizado };
  }

  excluir(id) {
    const existente = this.obterPorId(id);
    if (!existente) return false;
    getDb().prepare('DELETE FROM pets WHERE id = ?').run(id);
    return true;
  }
}

module.exports = new PetRepository();
