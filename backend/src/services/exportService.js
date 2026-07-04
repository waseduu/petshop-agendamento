const agendamentoRepository = require('../repositories/agendamentoRepository');

class ExportService {
  gerarCSV(filtros = {}) {
    const agendamentos = agendamentoRepository.listar(filtros);

    const header = 'ID;Data;Hora;Servico;Status;Pet;Especie;Raca;Tutor;Telefone\n';
    const rows = agendamentos.map(a => {
      const d = new Date(a.data_hora);
      const data = d.toISOString().split('T')[0];
      const hora = d.toTimeString().split(':').slice(0, 2).join(':');
      return `${a.id};${data};${hora};${a.servico};${a.status};${a.pet_nome};${a.especie};${a.raca || ''};${a.tutor_nome};${a.tutor_telefone}`;
    }).join('\n');

    return '\uFEFF' + header + rows;
  }
}

module.exports = new ExportService();
