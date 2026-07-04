const { getDb } = require('../database');

function verificarLembretes() {
  const db = getDb();
  const agora = new Date();
  const daqui24h = new Date(agora.getTime() + 24 * 60 * 60 * 1000);
  const inicio = daqui24h.toISOString().replace('T', ' ').slice(0, 16) + ':00';
  const fim = daqui24h.toISOString().replace('T', ' ').slice(0, 16) + ':59';

  const agendamentos = db.prepare(`SELECT a.id, a.data_hora, a.servico, p.nome AS pet_nome, c.nome AS tutor_nome, c.telefone AS tutor_telefone
    FROM agendamentos a
    JOIN pets p ON p.id = a.pet_id
    JOIN clientes c ON c.id = p.cliente_id
    WHERE a.data_hora BETWEEN ? AND ? AND a.status = 'agendado' AND a.observacao NOT LIKE '%LEMBRETE_ENVIADO%'`).all(inicio, fim);

  for (const ag of agendamentos) {
    console.log(`[LEMBRETE] ${ag.tutor_telefone}: Olá ${ag.tutor_nome}! Lembramos que ${ag.pet_nome} tem agendamento de ${ag.servico} amanhã às ${new Date(ag.data_hora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`);

    db.prepare(`UPDATE agendamentos SET observacao = CASE
      WHEN observacao IS NULL THEN 'LEMBRETE_ENVIADO'
      ELSE observacao || ' | LEMBRETE_ENVIADO'
    END WHERE id = ?`).run(ag.id);
  }

  if (agendamentos.length > 0) {
    console.log(`Lembretes enviados: ${agendamentos.length}`);
  }
}

module.exports = { verificarLembretes };
