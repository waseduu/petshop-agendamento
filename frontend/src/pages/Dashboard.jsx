import { useState, useEffect } from 'react';
import { dashboard } from '../services/api';
import Loading from '../components/Loading';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtroInicio, setFiltroInicio] = useState('');
  const [filtroFim, setFiltroFim] = useState('');

  function carregar(inicio, fim) {
    setLoading(true);
    const params = {};
    if (inicio && fim) { params.data_inicio = inicio; params.data_fim = fim; }
    dashboard.obter(params).then(setData).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => { carregar(); }, []);

  function aplicarFiltro() { carregar(filtroInicio, filtroFim); }

  function servicoLabel(s) {
    const map = { banho: '🛁 Banho', tosa: '✂️ Tosa', consulta: '🩺 Consulta' };
    return map[s] || s;
  }

  if (loading) return <Loading />;
  if (!data) return <Loading />;

  return (
    <div>
      <div className="header-bar">
        <h1>Dashboard</h1>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="date" value={filtroInicio} onChange={e => setFiltroInicio(e.target.value)} />
          <span>até</span>
          <input type="date" value={filtroFim} onChange={e => setFiltroFim(e.target.value)} />
          <button className="btn btn-primary btn-sm" onClick={aplicarFiltro}>Filtrar</button>
        </div>
      </div>

      <div className="grid">
        <div className="stat-card">
          <div className="number">{data.agendamentosHoje}</div>
          <div className="label">Hoje</div>
        </div>
        <div className="stat-card">
          <div className="number">{data.totalAgendamentos}</div>
          <div className="label">Total Agendamentos</div>
        </div>
        <div className="stat-card">
          <div className="number">{data.totalClientes}</div>
          <div className="label">Clientes</div>
        </div>
        <div className="stat-card">
          <div className="number">{data.totalPets}</div>
          <div className="label">Pets</div>
        </div>
      </div>

      <div className="grid" style={{ marginTop: '1rem' }}>
        <div className="card">
          <h2>Por Serviço</h2>
          {data.porServico.map(s => (
            <div key={s.servico} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>
              <span>{servicoLabel(s.servico)}</span>
              <strong>{s.total}</strong>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Por Status</h2>
          {data.porStatus.map(s => (
            <div key={s.status} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>
              <span className={`badge badge-${s.status}`}>{s.status}</span>
              <strong>{s.total}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Próximos Agendamentos</h2>
        <table>
          <thead>
            <tr>
              <th>Data/Hora</th>
              <th>Serviço</th>
              <th>Pet</th>
              <th>Tutor</th>
              <th>Telefone</th>
            </tr>
          </thead>
          <tbody>
            {data.proximos.map(a => {
              const d = new Date(a.data_hora);
              return (
                <tr key={a.id}>
                  <td>{d.toLocaleDateString('pt-BR')} {d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>{servicoLabel(a.servico)}</td>
                  <td>{a.pet_nome}</td>
                  <td>{a.tutor_nome}</td>
                  <td>{a.tutor_telefone}</td>
                </tr>
              );
            })}
            {data.proximos.length === 0 && (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: '#999' }}>Nenhum agendamento futuro</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
