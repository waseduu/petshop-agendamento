const API = '/api';

let onError = null;

export function setGlobalErrorHandler(handler) {
  onError = handler;
}

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const res = await fetch(`${API}${path}`, { ...options, headers });
    if (res.status === 204) return null;
    const data = await res.json();
    if (!res.ok) {
      const err = new Error(data.erro || 'Erro na requisição');
      err.status = res.status;
      if (onError) onError(err.message);
      throw err;
    }
    return data;
  } catch (err) {
    if (err.status) throw err;
    const networkErr = new Error('Erro de conexão com o servidor');
    if (onError) onError(networkErr.message);
    throw networkErr;
  }
}

export const auth = {
  login: (email, senha) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, senha }) }),
  register: (nome, email, senha) => request('/auth/register', { method: 'POST', body: JSON.stringify({ nome, email, senha }) }),
};

export const clientes = {
  listar: (params) => request(`/clientes?${new URLSearchParams(params)}`),
  obter: (id) => request(`/clientes/${id}`),
  criar: (dados) => request('/clientes', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id, dados) => request(`/clientes/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  excluir: (id) => request(`/clientes/${id}`, { method: 'DELETE' }),
};

export const pets = {
  listar: (params) => request(`/pets?${new URLSearchParams(params)}`),
  obter: (id) => request(`/pets/${id}`),
  porCliente: (clienteId) => request(`/pets/cliente/${clienteId}`),
  criar: (dados) => request('/pets', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id, dados) => request(`/pets/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  excluir: (id) => request(`/pets/${id}`, { method: 'DELETE' }),
};

export const agendamentos = {
  listar: (params) => request(`/agendamentos?${new URLSearchParams(params)}`),
  obter: (id) => request(`/agendamentos/${id}`),
  criar: (dados) => request('/agendamentos', { method: 'POST', body: JSON.stringify(dados) }),
  atualizar: (id, dados) => request(`/agendamentos/${id}`, { method: 'PUT', body: JSON.stringify(dados) }),
  cancelar: (id) => request(`/agendamentos/${id}/cancelar`, { method: 'PATCH' }),
  excluir: (id) => request(`/agendamentos/${id}`, { method: 'DELETE' }),
};

export const dashboard = {
  obter: (params) => request(`/dashboard?${new URLSearchParams(params)}`),
};

export const disponibilidade = {
  consultar: (params) => request(`/disponibilidade?${new URLSearchParams(params)}`),
};

export function downloadCSV(params) {
  const token = getToken();
  const query = new URLSearchParams(params).toString();
  fetch(`${API}/export/csv?${query}`, { headers: { Authorization: `Bearer ${token}` } })
    .then(res => res.blob())
    .then(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'agendamentos.csv';
      a.click();
      URL.revokeObjectURL(url);
    })
    .catch(() => {
      if (onError) onError('Erro ao exportar CSV');
    });
}
