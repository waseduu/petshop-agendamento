const authService = require('../services/authService');

class AuthController {
  async register(req, res) {
    try {
      const result = await authService.registrar(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  async login(req, res) {
    try {
      const result = await authService.login(req.body);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }
}

module.exports = new AuthController();
