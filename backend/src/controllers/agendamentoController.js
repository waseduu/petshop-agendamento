const agendamentoService = require('../services/agendamentoService');

class AgendamentoController {
  listar(req, res) {
    try {
      const result = agendamentoService.listar(req.query);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  obterPorId(req, res) {
    try {
      const result = agendamentoService.obterPorId(Number(req.params.id));
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  criar(req, res) {
    try {
      const result = agendamentoService.criar(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  atualizar(req, res) {
    try {
      const result = agendamentoService.atualizar(Number(req.params.id), req.body);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  cancelar(req, res) {
    try {
      const result = agendamentoService.cancelar(Number(req.params.id));
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  excluir(req, res) {
    try {
      agendamentoService.excluir(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }
}

module.exports = new AgendamentoController();
