const petService = require('../services/petService');

class PetController {
  listar(req, res) {
    try {
      const result = petService.listar(req.query);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  obterPorId(req, res) {
    try {
      const result = petService.obterPorId(Number(req.params.id));
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  porCliente(req, res) {
    try {
      const result = petService.porCliente(Number(req.params.clienteId));
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  criar(req, res) {
    try {
      const result = petService.criar(req.body);
      res.status(201).json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  atualizar(req, res) {
    try {
      const result = petService.atualizar(Number(req.params.id), req.body);
      res.json(result);
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }

  excluir(req, res) {
    try {
      petService.excluir(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(err.status || 500).json({ erro: err.message || 'Erro interno' });
    }
  }
}

module.exports = new PetController();
