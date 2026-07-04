const agendamentoRepository = require('../repositories/agendamentoRepository');

const HORARIO_INICIO = 8;
const HORARIO_FIM = 18;

class DisponibilidadeService {
  gerarHorarios() {
    const horarios = [];
    for (let h = HORARIO_INICIO; h < HORARIO_FIM; h++) {
      horarios.push(`${String(h).padStart(2, '0')}:00`);
    }
    return horarios;
  }

  consultar({ data, pet_id }) {
    if (!data) {
      throw { status: 400, message: 'Data é obrigatória' };
    }

    const dataObj = new Date(`${data}T12:00:00`);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    if (dataObj < hoje) {
      throw { status: 400, message: 'Não é possível consultar disponibilidade para datas passadas' };
    }

    const todosHorarios = this.gerarHorarios();
    const ocupados = agendamentoRepository.horariosOcupados(data, pet_id || null);
    const horasOcupadas = new Set(ocupados.map(o => o.hora));
    const disponiveis = todosHorarios.filter(h => !horasOcupadas.has(h));

    return {
      data,
      horarios_disponiveis: disponiveis,
      horarios_ocupados: [...horasOcupadas].sort(),
      total_disponivel: disponiveis.length
    };
  }
}

module.exports = new DisponibilidadeService();
