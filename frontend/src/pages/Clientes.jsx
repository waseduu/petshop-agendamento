import { useState, useEffect } from 'react';
import { clientes } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';

export default function Clientes() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ nome: '', telefone: '', email: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  function carregar(nome) {
    setLoading(true);
    const params = {};
    if (nome) params.nome = nome;
    clientes.listar(params).then(setLista).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => { carregar(); }, []);

  function buscar() { carregar(busca); }

  function openModal(cliente = null) {
    setError('');
    if (cliente) {
      setForm({ nome: cliente.nome, telefone: cliente.telefone, email: cliente.email || '' });
      setModal(cliente);
    } else {
      setForm({ nome: '', telefone: '', email: '' });
      setModal({ id: null });
    }
  }

  async function salvar(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (modal.id) {
        await clientes.atualizar(modal.id, form);
        toast.addToast('Cliente atualizado com sucesso!', 'success');
      } else {
        await clientes.criar(form);
        toast.addToast('Cliente cadastrado com sucesso!', 'success');
      }
      setModal(null);
      carregar();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function excluir(id) {
    if (!confirm('Excluir este cliente? Todas os pets e agendamentos serão removidos.')) return;
    try {
      await clientes.excluir(id);
      toast.addToast('Cliente excluído', 'success');
      carregar();
    } catch (err) {
      toast.addToast(err.message, 'error');
    }
  }

  return (
    <div>
      <div className="header-bar">
        <h1>Clientes</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>Novo Cliente</button>
      </div>

      <div className="search-bar">
        <input placeholder="Buscar por nome..." value={busca} onChange={e => setBusca(e.target.value)} onKeyDown={e => e.key === 'Enter' && buscar()} />
        <button className="btn btn-outline btn-sm" onClick={buscar}>Buscar</button>
      </div>

      <div className="card">
        {loading ? <Loading /> : (
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Telefone</th>
                <th>Email</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map(c => (
                <tr key={c.id}>
                  <td>{c.nome}</td>
                  <td>{c.telefone}</td>
                  <td>{c.email || '-'}</td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => openModal(c)}>Editar</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={() => excluir(c.id)}>Excluir</button>
                  </td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan={4} style={{ textAlign: 'center', color: '#999' }}>Nenhum cliente encontrado</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => !saving && setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{modal.id ? 'Editar Cliente' : 'Novo Cliente'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={salvar}>
              <div className="form-group">
                <label>Nome</label>
                <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required disabled={saving} />
              </div>
              <div className="form-group">
                <label>Telefone</label>
                <input value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} required disabled={saving} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} disabled={saving} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModal(null)} disabled={saving}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Salvando...' : modal.id ? 'Salvar' : 'Criar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
