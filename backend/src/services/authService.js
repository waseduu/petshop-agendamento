const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioRepository = require('../repositories/usuarioRepository');

class AuthService {
  async registrar({ nome, email, senha }) {
    if (!nome || !email || !senha) {
      throw { status: 400, message: 'Todos os campos são obrigatórios' };
    }

    const existente = usuarioRepository.obterPorEmail(email);
    if (existente) {
      throw { status: 400, message: 'Email já cadastrado' };
    }

    const usuario = usuarioRepository.criar({ nome, email, senha });
    const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return { token, usuario };
  }

  async login({ email, senha }) {
    if (!email || !senha) {
      throw { status: 400, message: 'Email e senha são obrigatórios' };
    }

    const usuario = usuarioRepository.obterPorEmail(email);
    if (!usuario || !bcrypt.compareSync(senha, usuario.senha)) {
      throw { status: 401, message: 'Credenciais inválidas' };
    }

    const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return { token, usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email } };
  }
}

module.exports = new AuthService();
