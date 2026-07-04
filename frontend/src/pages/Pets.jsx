import { useState, useEffect } from 'react';
import { pets, clientes } from '../services/api';
import { useToast } from '../context/ToastContext';
import Loading from '../components/Loading';

export default function Pets() {
  const [lista, setLista] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clientesList, setClientesList] = useState([]);
  const [busca, setBusca] = useState('');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ nome: '', especie: 'cachorro', raca: '', idade: '', cliente_id: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  function carregar(nome) {
    setLoading(true);
    const params = {};
    if (nome) params.nome = nome;
    Promise.all([
      pets.listar(params),
      clientes.listar({})
    ]).then(([petsData, clientesData]) => {
      setLista(petsData);
      setClientesList(clientesData);
    }).catch(() => {}).finally(() => setLoading(false));
  }

  useEffect(() => { carregar(); }, []);

  function buscar() { carregar(busca); }

  function openModal(pet = null) {
    setError('');
    if (pet) {
      setForm({ nome: pet.nome, especie: pet.especie, raca: pet.raca || '', idade: pet.idade?.toString() || '', cliente_id: pet.cliente_id });
      setModal(pet);
    } else {
      setForm({ nome: '', especie: 'cachorro', raca: '', idade: '', cliente_id: '' });
      setModal({ id: null });
    }
  }

  async function salvar(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const dados = { ...form, idade: form.idade ? Number(form.idade) : null };
      if (modal.id) {
        await pets.atualizar(modal.id, dados);
        toast.addToast('Pet atualizado com sucesso!', 'success');
      } else {
        await pets.criar(dados);
        toast.addToast('Pet cadastrado com sucesso!', 'success');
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
    if (!confirm('Excluir este pet?')) return;
    try {
      await pets.excluir(id);
      toast.addToast('Pet excluído', 'success');
      carregar();
    } catch (err) {
      toast.addToast(err.message, 'error');
    }
  }

  return (
    <div>
      <div className="header-bar">
        <h1>Pets</h1>
        <button className="btn btn-primary" onClick={() => openModal()}>Novo Pet</button>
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
                <th>Espécie</th>
                <th>Raça</th>
                <th>Idade</th>
                <th>Tutor</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {lista.map(p => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.especie}</td>
                  <td>{p.raca || '-'}</td>
                  <td>{p.idade ?? '-'}</td>
                  <td>{p.cliente_nome}</td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => openModal(p)}>Editar</button>{' '}
                    <button className="btn btn-danger btn-sm" onClick={() => excluir(p.id)}>Excluir</button>
                  </td>
                </tr>
              ))}
              {lista.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', color: '#999' }}>Nenhum pet encontrado</td></tr>}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => !saving && setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{modal.id ? 'Editar Pet' : 'Novo Pet'}</h2>
            {error && <div className="alert alert-error">{error}</div>}
            <form onSubmit={salvar}>
              <div className="form-group">
                <label>Nome</label>
                <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} required disabled={saving} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Espécie</label>
                  <select value={form.especie} onChange={e => setForm({ ...form, especie: e.target.value })} disabled={saving}>
                    <option value="cachorro">Cachorro</option>
                    <option value="gato">Gato</option>
                    <option value="outro">Outro</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Raça</label>
                  <input value={form.raca} onChange={e => setForm({ ...form, raca: e.target.value })} disabled={saving} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Idade</label>
                  <input type="number" value={form.idade} onChange={e => setForm({ ...form, idade: e.target.value })} disabled={saving} />
                </div>
                <div className="form-group">
                  <label>Tutor</label>
                  <select value={form.cliente_id} onChange={e => setForm({ ...form, cliente_id: e.target.value })} required disabled={saving}>
                    <option value="">Selecione...</option>
                    {clientesList.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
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
