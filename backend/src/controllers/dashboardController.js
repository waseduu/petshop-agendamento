const dashboardService = require('../services/dashboardService');

class DashboardController {
  obter(req, res) {
    try {
      const result = dashboardService.obter(req.query);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }
}

module.exports = new DashboardController();
