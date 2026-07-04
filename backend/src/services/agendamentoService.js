const agendamentoRepository = require('../repositories/agendamentoRepository');
const petRepository = require('../repositories/petRepository');

class AgendamentoService {
  listar(filtros = {}) {
    return agendamentoRepository.listar(filtros);
  }

  obterPorId(id) {
    const ag = agendamentoRepository.obterPorId(id);
    if (!ag) throw { status: 404, message: 'Agendamento não encontrado' };
    return ag;
  }

  criar(dados) {
    if (!dados.pet_id || !dados.servico || !dados.data_hora) {
      throw { status: 400, message: 'Pet, serviço e data/hora são obrigatórios' };
    }

    if (!['banho', 'tosa', 'consulta'].includes(dados.servico)) {
      throw { status: 400, message: 'Serviço inválido' };
    }

    const agendamentoDate = new Date(dados.data_hora);
    const now = new Date();
    if (agendamentoDate <= now) {
      throw { status: 400, message: 'Não é possível agendar em datas passadas' };
    }

    const pet = petRepository.obterPorId(dados.pet_id);
    if (!pet) throw { status: 404, message: 'Pet não encontrado' };

    const conflito = agendamentoRepository.verificarConflito(dados.pet_id, dados.data_hora);
    if (conflito) {
      throw { status: 400, message: 'Este pet já possui um agendamento neste horário' };
    }

    return agendamentoRepository.criar(dados);
  }

  atualizar(id, dados) {
    this.obterPorId(id);

    if (dados.data_hora) {
      const agendamentoDate = new Date(dados.data_hora);
      const now = new Date();
      if (agendamentoDate <= now) {
        throw { status: 400, message: 'Não é possível agendar em datas passadas' };
      }
    }

    const atualizado = agendamentoRepository.atualizar(id, dados);
    if (!atualizado) throw { status: 404, message: 'Agendamento não encontrado' };
    return atualizado;
  }

  cancelar(id) {
    this.obterPorId(id);
    const resultado = agendamentoRepository.cancelar(id);
    if (!resultado) throw { status: 404, message: 'Agendamento não encontrado' };
    if (resultado.conflict) throw { status: 400, message: 'Agendamento já cancelado' };
    return resultado;
  }

  excluir(id) {
    this.obterPorId(id);
    const removido = agendamentoRepository.excluir(id);
    if (!removido) throw { status: 404, message: 'Agendamento não encontrado' };
  }
}

module.exports = new AgendamentoService();
