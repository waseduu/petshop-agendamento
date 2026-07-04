const disponibilidadeService = require('../services/disponibilidadeService');

class DisponibilidadeController {
  consultar(req, res) {
    try {
      const result = disponibilidadeService.consultar(req.query);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }
}

module.exports = new DisponibilidadeController();
