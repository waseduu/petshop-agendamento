const { getDb } = require('../database');
const bcrypt = require('bcryptjs');

class UsuarioRepository {
  obterPorEmail(email) {
    return getDb().prepare('SELECT * FROM usuarios WHERE email = ?').get(email);
  }

  obterPorId(id) {
    return getDb().prepare('SELECT id, nome, email FROM usuarios WHERE id = ?').get(id);
  }

  criar({ nome, email, senha }) {
    const db = getDb();
    const hash = bcrypt.hashSync(senha, 10);
    const result = db.prepare('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)').run(nome, email, hash);
    return { id: result.lastInsertRowid, nome, email };
  }
}

module.exports = new UsuarioRepository();
