const exportService = require('../services/exportService');

class ExportController {
  csv(req, res) {
    try {
      const csv = exportService.gerarCSV(req.query);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=agendamentos.csv');
      res.send(csv);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }
}

module.exports = new ExportController();
