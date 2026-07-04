const clienteService = require('../services/clienteService');

class ClienteController {
  listar(req, res) {
    try {
      const result = clienteService.listar(req.query);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  obterPorId(req, res) {
    try {
      const result = clienteService.obterPorId(Number(req.params.id));
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  criar(req, res) {
    try {
      const result = clienteService.criar(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  atualizar(req, res) {
    try {
      const result = clienteService.atualizar(Number(req.params.id), req.body);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  excluir(req, res) {
    try {
      clienteService.excluir(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }
}

module.exports = new ClienteController();
