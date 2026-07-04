import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clientes, pets, agendamentos, disponibilidade } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function NovoAgendamento() {
  const navigate = useNavigate();
  const toast = useToast();
  const [clientesList, setClientesList] = useState([]);
  const [petsList, setPetsList] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    cliente_id: '',
    pet_id: '',
    servico: 'banho',
    data: '',
    hora: '',
    observacao: ''
  });

  useEffect(() => {
    clientes.listar({}).then(setClientesList).catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.cliente_id) { setPetsList([]); return; }
    pets.porCliente(form.cliente_id).then(setPetsList).catch(() => {});
    setForm(f => ({ ...f, pet_id: '' }));
  }, [form.cliente_id]);

  useEffect(() => {
    if (!form.data) { setSlots([]); return; }
    setLoadingSlots(true);
    const params = { data: form.data };
    if (form.pet_id) params.pet_id = form.pet_id;
    disponibilidade.consultar(params)
      .then(data => {
        setSlots(data.horarios_disponiveis || []);
        setForm(f => ({ ...f, hora: '' }));
      })
      .catch(() => {})
      .finally(() => setLoadingSlots(false));
  }, [form.data, form.pet_id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.pet_id || !form.data || !form.hora) {
      setError('Selecione pet, data e horário');
      return;
    }

    setSaving(true);
    try {
      const data_hora = `${form.data}T${form.hora}:00`;
      await agendamentos.criar({
        pet_id: Number(form.pet_id),
        servico: form.servico,
        data_hora,
        observacao: form.observacao || undefined
      });
      toast.addToast('Agendamento criado com sucesso!', 'success');
      navigate('/agendamentos');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="header-bar">
        <h1>Novo Agendamento</h1>
      </div>

      <div className="card" style={{ maxWidth: 600 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Tutor</label>
            <select value={form.cliente_id} onChange={e => setForm({ ...form, cliente_id: e.target.value })} required disabled={saving}>
              <option value="">Selecione o tutor...</option>
              {clientesList.map(c => <option key={c.id} value={c.id}>{c.nome} - {c.telefone}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Pet</label>
            <select value={form.pet_id} onChange={e => setForm({ ...form, pet_id: e.target.value })} required disabled={saving || !form.cliente_id}>
              <option value="">Selecione o pet...</option>
              {petsList.map(p => <option key={p.id} value={p.id}>{p.nome} ({p.especie})</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Serviço</label>
            <select value={form.servico} onChange={e => setForm({ ...form, servico: e.target.value })} disabled={saving}>
              <option value="banho">Banho</option>
              <option value="tosa">Tosa</option>
              <option value="consulta">Consulta</option>
            </select>
          </div>

          <div className="form-group">
            <label>Data</label>
            <input type="date" value={form.data}
              onChange={e => setForm({ ...form, data: e.target.value })}
              min={new Date().toISOString().split('T')[0]}
              required disabled={saving} />
          </div>

          <div className="form-group">
            <label>Horário</label>
            {loadingSlots ? (
              <p style={{ color: '#999', fontSize: '0.9rem' }}>Carregando horários...</p>
            ) : slots.length > 0 ? (
              <div className="slots-grid">
                {slots.map(h => (
                  <div key={h}
                    className={`slot ${form.hora === h ? 'selected' : ''}`}
                    onClick={() => !saving && setForm({ ...form, hora: h })}>
                    {h}
                  </div>
                ))}
              </div>
            ) : (
              form.data && <p style={{ color: '#999', fontSize: '0.9rem' }}>Nenhum horário disponível nesta data</p>
            )}
          </div>

          <div className="form-group">
            <label>Observação</label>
            <textarea value={form.observacao} onChange={e => setForm({ ...form, observacao: e.target.value })} rows={2} disabled={saving} />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={() => navigate('/agendamentos')} disabled={saving}>Cancelar</button>
            <button type="submit" className="btn btn-success" disabled={saving || !form.hora}>
              {saving ? 'Agendando...' : 'Agendar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
