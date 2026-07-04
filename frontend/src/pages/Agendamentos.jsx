import { useState, useEffect } from 'react';
import { agendamentos, downloadCSV } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import Loading from '../components/Loading';

export default function Agendamentos() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtros, setFiltros] = useState({ nome: '', status: '', servico: '', data_inicio: '', data_fim: '' });
  const navigate = useNavigate();
  const toast = useToast();

  function carregar() {
    setLoading(true);
    const params = {};
    Object.entries(filtros).forEach(([k, v]) => { if (v) params[k] = v; });
    agendamentos.listar(params).then(setLista).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => { carregar(); }, []);

  function servicoLabel(s) {
    const map = { banho: '🛁 Banho', tosa: '✂️ Tosa', consulta: '🩺 Consulta' };
    return map[s] || s;
  }

  async function cancelar(id) {
    if (!confirm('Cancelar este agendamento?')) return;
    try {
      await agendamentos.cancelar(id);
      toast.addToast('Agendamento cancelado', 'success');
      carregar();
    } catch (err) {
      toast.addToast(err.message, 'error');
    }
  }

  return (
    <div>
      <div className="header-bar">
        <h1>Agendamentos</h1>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn btn-success" onClick={() => navigate('/agendamentos/novo')}>Novo Agendamento</button>
          <button className="btn btn-outline" onClick={() => downloadCSV(filtros)}>Exportar CSV</button>
        </div>
      </div>

      <div className="card">
        <div className="search-bar">
          <input placeholder="Buscar por tutor ou pet..." value={filtros.nome} onChange={e => setFiltros({ ...filtros, nome: e.target.value })} />
          <select value={filtros.servico} onChange={e => setFiltros({ ...filtros, servico: e.target.value })}>
            <option value="">Todos serviços</option>
            <option value="banho">Banho</option>
            <option value="tosa">Tosa</option>
            <option value="consulta">Consulta</option>
          </select>
          <select value={filtros.status} onChange={e => setFiltros({ ...filtros, status: e.target.value })}>
            <option value="">Todos status</option>
            <option value="agendado">Agendado</option>
            <option value="cancelado">Cancelado</option>
            <option value="concluido">Concluído</option>
          </select>
          <input type="date" value={filtros.data_inicio} onChange={e => setFiltros({ ...filtros, data_inicio: e.target.value })} />
          <span>até</span>
          <input type="date" value={filtros.data_fim} onChange={e => setFiltros({ ...filtros, data_fim: e.target.value })} />
          <button className="btn btn-primary btn-sm" onClick={carregar}>Filtrar</button>
        </div>

        {loading ? <Loading /> : (
          <table>
            <thead>
              <tr>
                <th>Data/Hora</th>
                <th>Serviço</th>
                <th>Pet</th>
                <th>Tutor</th>
                <th>Telefone</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map(a => {
                const d = new Date(a.data_hora);
                return (
                  <tr key={a.id}>
                    <td>{d.toLocaleDateString('pt-BR')} {d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td>{servicoLabel(a.servico)}</td>
                    <td>{a.pet_nome}</td>
                    <td>{a.tutor_nome}</td>
                    <td>{a.tutor_telefone}</td>
                    <td><span className={`badge badge-${a.status}`}>{a.status}</span></td>
                    <td>
                      {a.status === 'agendado' && (
                        <button className="btn btn-danger btn-sm" onClick={() => cancelar(a.id)}>Cancelar</button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {lista.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', color: '#999' }}>Nenhum agendamento encontrado</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
