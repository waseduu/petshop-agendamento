const { getDb } = require('../database');
const agendamentoRepository = require('../repositories/agendamentoRepository');

class DashboardService {
  obter({ data_inicio, data_fim } = {}) {
    const db = getDb();

    const hoje = new Date().toISOString().split('T')[0];
    const agendamentosHoje = db.prepare(`SELECT COUNT(*) as total FROM agendamentos a WHERE date(a.data_hora) = ? AND a.status = 'agendado'`).get(hoje);

    const totalClientes = db.prepare('SELECT COUNT(*) as total FROM clientes').get();
    const totalPets = db.prepare('SELECT COUNT(*) as total FROM pets').get();

    let totalAgendamentos;
    if (data_inicio && data_fim) {
      totalAgendamentos = db.prepare('SELECT COUNT(*) as total FROM agendamentos a WHERE a.data_hora >= ? AND a.data_hora <= ?')
        .get(`${data_inicio}T00:00:00`, `${data_fim}T23:59:59`);
    } else {
      totalAgendamentos = db.prepare('SELECT COUNT(*) as total FROM agendamentos a').get();
    }

    return {
      totalAgendamentos: totalAgendamentos.total,
      agendamentosHoje: agendamentosHoje.total,
      totalClientes: totalClientes.total,
      totalPets: totalPets.total,
      porServico: agendamentoRepository.totalPorServico(data_inicio, data_fim),
      porStatus: agendamentoRepository.totalPorStatus(data_inicio, data_fim),
      proximos: agendamentoRepository.proximos()
    };
  }
}

module.exports = new DashboardService();
