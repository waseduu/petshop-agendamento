const petRepository = require('../repositories/petRepository');
const clienteRepository = require('../repositories/clienteRepository');

class PetService {
  listar(filtros = {}) {
    return petRepository.listar(filtros);
  }

  obterPorId(id) {
    const pet = petRepository.obterPorId(id);
    if (!pet) throw { status: 404, message: 'Pet não encontrado' };
    return pet;
  }

  porCliente(clienteId) {
    return petRepository.porCliente(clienteId);
  }

  criar(dados) {
    if (!dados.nome || !dados.especie || !dados.cliente_id) {
      throw { status: 400, message: 'Nome, espécie e cliente são obrigatórios' };
    }
    const cliente = clienteRepository.obterPorId(dados.cliente_id);
    if (!cliente) throw { status: 404, message: 'Cliente não encontrado' };
    return petRepository.criar(dados);
  }

  atualizar(id, dados) {
    this.obterPorId(id);
    const atualizado = petRepository.atualizar(id, dados);
    if (!atualizado) throw { status: 404, message: 'Pet não encontrado' };
    return atualizado;
  }

  excluir(id) {
    this.obterPorId(id);
    const removido = petRepository.excluir(id);
    if (!removido) throw { status: 404, message: 'Pet não encontrado' };
  }
}

module.exports = new PetService();
