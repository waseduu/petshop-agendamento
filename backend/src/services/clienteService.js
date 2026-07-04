const clienteRepository = require('../repositories/clienteRepository');

class ClienteService {
  listar(filtros = {}) {
    return clienteRepository.listar(filtros);
  }

  obterPorId(id) {
    const cliente = clienteRepository.obterPorId(id);
    if (!cliente) throw { status: 404, message: 'Cliente não encontrado' };
    return cliente;
  }

  criar(dados) {
    if (!dados.nome || !dados.telefone) {
      throw { status: 400, message: 'Nome e telefone são obrigatórios' };
    }
    return clienteRepository.criar(dados);
  }

  atualizar(id, dados) {
    this.obterPorId(id);
    const atualizado = clienteRepository.atualizar(id, dados);
    if (!atualizado) throw { status: 404, message: 'Cliente não encontrado' };
    return atualizado;
  }

  excluir(id) {
    this.obterPorId(id);
    const removido = clienteRepository.excluir(id);
    if (!removido) throw { status: 404, message: 'Cliente não encontrado' };
  }
}

module.exports = new ClienteService();
