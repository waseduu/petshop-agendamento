import { useEffect, useState } from 'react';

const API = '/api';

function App() {
  const [token, setToken] = useState('');
  const [loginData, setLoginData] = useState({ email: 'admin@petshop.com', password: 'petshop123' });
  const [clients, setClients] = useState([]);
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dashboard, setDashboard] = useState({ total: 0, agendados: 0, cancelados: 0, byService: [] });
  const [form, setForm] = useState({ nome: '', telefone: '', email: '' });
  const [petForm, setPetForm] = useState({ nome: '', especie: '', raca: '', idade: '', cliente_id: '' });
  const [appointmentForm, setAppointmentForm] = useState({ pet_id: '', servico: 'Banho', data_hora: '' });
  const [availability, setAvailability] = useState([]);
  const [search, setSearch] = useState('');

  async function request(path, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await fetch(`${API}${path}`, { ...options, headers });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Erro inesperado');
    return data;
  }

  async function login() {
    const result = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData),
    }).then((res) => res.json());
    if (result.token) {
      setToken(result.token);
      loadData();
    }
  }

  async function loadData() {
    const [clientsData, petsData, appointmentsData, dashboardData] = await Promise.all([
      request('/clients'),
      request('/pets'),
      request('/appointments'),
      request('/dashboard'),
    ]);
    setClients(clientsData);
    setPets(petsData);
    setAppointments(appointmentsData);
    setDashboard(dashboardData);
  }

  useEffect(() => {
    if (token) loadData();
  }, [token]);

  async function handleCreateClient(event) {
    event.preventDefault();
    const created = await request('/clients', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setClients((prev) => [...prev, created]);
    setForm({ nome: '', telefone: '', email: '' });
  }

  async function handleCreatePet(event) {
    event.preventDefault();
    const created = await request('/pets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...petForm, idade: Number(petForm.idade) }) });
    setPets((prev) => [...prev, created]);
    setPetForm({ nome: '', especie: '', raca: '', idade: '', cliente_id: '' });
  }

  async function handleCreateAppointment(event) {
    event.preventDefault();
    const created = await request('/appointments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...appointmentForm, pet_id: Number(appointmentForm.pet_id) }) });
    setAppointments((prev) => [...prev, created]);
    setAppointmentForm({ pet_id: '', servico: 'Banho', data_hora: '' });
  }

  async function handleCancel(id) {
    await request(`/appointments/${id}/cancel`, { method: 'PATCH' });
    loadData();
  }

  async function checkAvailability() {
    if (!appointmentForm.data_hora) return;
    const date = appointmentForm.data_hora.slice(0, 10);
    const result = await request(`/availability?date=${date}`);
    setAvailability(result);
  }

  async function searchAppointments() {
    const result = await request(`/appointments?search=${encodeURIComponent(search)}`);
    setAppointments(result);
  }

  async function exportCsv() {
    window.location.href = `${API}/appointments/export`;
  }

  if (!token) {
    return (
      <div className="app-shell">
        <h1>Pet Shop Agenda</h1>
        <p>Entre com as credenciais de administrador.</p>
        <div className="card">
          <input value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} placeholder="E-mail" />
          <input type="password" value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} placeholder="Senha" />
          <button onClick={login}>Entrar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <h1>Pet Shop Agenda</h1>
      <div className="stats-grid">
        <div className="card"><h3>{dashboard.total}</h3><p>Total</p></div>
        <div className="card"><h3>{dashboard.agendados}</h3><p>Agendados</p></div>
        <div className="card"><h3>{dashboard.cancelados}</h3><p>Cancelados</p></div>
      </div>

      <div className="grid">
        <section className="card">
          <h2>Cadastrar tutor</h2>
          <form onSubmit={handleCreateClient}>
            <input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} placeholder="Nome" required />
            <input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} placeholder="Telefone" required />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="E-mail" required />
            <button type="submit">Salvar</button>
          </form>
        </section>

        <section className="card">
          <h2>Cadastrar pet</h2>
          <form onSubmit={handleCreatePet}>
            <input value={petForm.nome} onChange={(e) => setPetForm({ ...petForm, nome: e.target.value })} placeholder="Nome do pet" required />
            <input value={petForm.especie} onChange={(e) => setPetForm({ ...petForm, especie: e.target.value })} placeholder="Espécie" required />
            <input value={petForm.raca} onChange={(e) => setPetForm({ ...petForm, raca: e.target.value })} placeholder="Raça" required />
            <input value={petForm.idade} onChange={(e) => setPetForm({ ...petForm, idade: e.target.value })} placeholder="Idade" required />
            <select value={petForm.cliente_id} onChange={(e) => setPetForm({ ...petForm, cliente_id: e.target.value })} required>
              <option value="">Selecione o tutor</option>
              {clients.map((client) => <option key={client.id} value={client.id}>{client.nome}</option>)}
            </select>
            <button type="submit">Salvar</button>
          </form>
        </section>
      </div>

      <section className="card">
        <h2>Agendar serviço</h2>
        <form onSubmit={handleCreateAppointment}>
          <select value={appointmentForm.pet_id} onChange={(e) => setAppointmentForm({ ...appointmentForm, pet_id: e.target.value })} required>
            <option value="">Selecione o pet</option>
            {pets.map((pet) => <option key={pet.id} value={pet.id}>{pet.nome} ({pet.cliente_nome})</option>)}
          </select>
          <select value={appointmentForm.servico} onChange={(e) => setAppointmentForm({ ...appointmentForm, servico: e.target.value })}>
            <option value="Banho">Banho</option>
            <option value="Tosa">Tosa</option>
            <option value="Consulta">Consulta</option>
          </select>
          <input type="datetime-local" value={appointmentForm.data_hora} onChange={(e) => setAppointmentForm({ ...appointmentForm, data_hora: e.target.value })} required />
          <button type="button" onClick={checkAvailability}>Ver horários</button>
          <button type="submit">Agendar</button>
        </form>
        {availability.length > 0 && <p>Horários livres: {availability.join(', ')}</p>}
      </section>

      <section className="card">
        <h2>Agendamentos</h2>
        <div className="toolbar">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pesquisar por tutor ou pet" />
          <button onClick={searchAppointments}>Buscar</button>
          <button onClick={exportCsv}>Exportar CSV</button>
        </div>
        <ul>
          {appointments.map((appointment) => (
            <li key={appointment.id}>
              <strong>{appointment.cliente_nome}</strong> - {appointment.pet_nome} - {appointment.servico} - {appointment.data_hora} - {appointment.status}
              {appointment.status !== 'cancelado' && <button onClick={() => handleCancel(appointment.id)}>Cancelar</button>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default App;
