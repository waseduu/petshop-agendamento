# Pet Shop - Sistema de Agendamento

Sistema completo de agendamento para pet shop com frontend React, backend Node.js + Express, banco SQLite, autenticação JWT e testes automatizados.

---

## Funcionalidades

- **Cadastro de Clientes** — CRUD completo com busca por nome
- **Cadastro de Pets** — CRUD completo vinculado ao tutor
- **Agendamento de Serviços** — Banho, Tosa e Consulta
- **Listagem de Agendamentos** — Com filtros por período, status, serviço e busca por nome
- **Cancelamento de Agendamento** — Com proteção contra duplo cancelamento
- **Dashboard** — Estatísticas com filtro por período
- **Exportar CSV** — Agendamentos filtrados em formato CSV
- **Horários Disponíveis** — Consulta de slots livres por dia (considerando conflitos do mesmo tutor)
- **Lembrete Automático** — Cron job que dispara lembretes 24h antes (via console/log)

## Regras de Negócio

- Um pet não pode ter dois agendamentos no mesmo horário
- O sistema impede agendamentos em datas passadas
- O tutor pode ter vários pets
- Cada pet pertence a apenas um tutor
- A disponibilidade considera conflitos entre pets do mesmo tutor

## Requisitos

- Node.js 18+
- NPM

## Como Rodar

### Backend

```bash
cd backend
npm install
npm start
```

Servidor roda em `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend roda em `http://localhost:5173` (com proxy para o backend)

### Testes

```bash
cd backend
npm test
```

---

## Estrutura do Projeto

### Backend (Arquitetura em Camadas)

```
backend/
├── src/
│   ├── index.js                 # Servidor Express + rotas
│   ├── database.js              # SQLite (init e conexão)
│   ├── middleware/
│   │   └── auth.js              # JWT middleware
│   ├── routes/                  # Definição de rotas (thin)
│   │   ├── auth.js
│   │   ├── clientes.js
│   │   ├── pets.js
│   │   ├── agendamentos.js
│   │   ├── dashboard.js
│   │   ├── disponibilidade.js
│   │   └── export.js
│   ├── controllers/             # HTTP handling
│   │   ├── authController.js
│   │   ├── clienteController.js
│   │   ├── petController.js
│   │   ├── agendamentoController.js
│   │   ├── dashboardController.js
│   │   ├── disponibilidadeController.js
│   │   └── exportController.js
│   ├── services/                # Regras de negócio
│   │   ├── authService.js
│   │   ├── clienteService.js
│   │   ├── petService.js
│   │   ├── agendamentoService.js
│   │   ├── dashboardService.js
│   │   ├── disponibilidadeService.js
│   │   ├── exportService.js
│   │   └── lembrete.js
│   └── repositories/            # Acesso a dados (SQL)
│       ├── clienteRepository.js
│       ├── petRepository.js
│       ├── agendamentoRepository.js
│       └── usuarioRepository.js
├── tests/                       # Testes automatizados
│   ├── setup.js
│   ├── auth.test.js
│   ├── clientes.test.js
│   └── agendamentos.test.js
├── .env
├── package.json
└── vitest.config.js
```

### Frontend

```
frontend/
├── src/
│   ├── main.jsx                 # Entry point
│   ├── App.jsx                  # Rotas
│   ├── index.css                # Estilos (responsivo)
│   ├── context/
│   │   └── AuthContext.jsx      # Contexto de autenticação
│   ├── services/
│   │   └── api.js               # Cliente HTTP (fetch + token)
│   ├── components/
│   │   └── Layout.jsx           # Sidebar + layout
│   └── pages/
│       ├── Login.jsx            # Login/Registro
│       ├── Dashboard.jsx        # Estatísticas + filtro período
│       ├── Clientes.jsx         # CRUD + busca
│       ├── Pets.jsx             # CRUD + busca
│       ├── Agendamentos.jsx     # Lista + filtros + CSV + cancelar
│       └── NovoAgendamento.jsx  # Agendamento com seleção de horários
├── index.html
├── vite.config.js
└── package.json
```

## API Endpoints

### Autenticação
| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/register` | Registrar usuário |
| POST | `/api/auth/login` | Login |

### Clientes (autenticado)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/clientes` | Listar (query: `nome`) |
| GET | `/api/clientes/:id` | Obter por ID |
| POST | `/api/clientes` | Criar |
| PUT | `/api/clientes/:id` | Atualizar |
| DELETE | `/api/clientes/:id` | Excluir |

### Pets (autenticado)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/pets` | Listar (query: `nome`, `cliente_id`) |
| GET | `/api/pets/:id` | Obter por ID |
| GET | `/api/pets/cliente/:clienteId` | Pets de um cliente |
| POST | `/api/pets` | Criar |
| PUT | `/api/pets/:id` | Atualizar |
| DELETE | `/api/pets/:id` | Excluir |

### Agendamentos (autenticado)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/agendamentos` | Listar (query: `data_inicio`, `data_fim`, `status`, `servico`, `nome`) |
| GET | `/api/agendamentos/:id` | Obter por ID |
| POST | `/api/agendamentos` | Criar |
| PUT | `/api/agendamentos/:id` | Atualizar |
| PATCH | `/api/agendamentos/:id/cancelar` | Cancelar |
| DELETE | `/api/agendamentos/:id` | Excluir |

### Dashboard (autenticado)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/dashboard` | Estatísticas (query: `data_inicio`, `data_fim`) |

### Disponibilidade (autenticado)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/disponibilidade` | Horários livres (query: `data`, `pet_id` opcional) |

### Export (autenticado)
| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/api/export/csv` | CSV dos agendamentos (query: mesmos filtros da listagem) |

### Resposta de Disponibilidade

```
GET /api/disponibilidade?data=2026-07-05&pet_id=1

{
  "data": "2026-07-05",
  "horarios_disponiveis": ["08:00", "11:00", "12:00", "13:00", "15:00", "16:00", "17:00"],
  "horarios_ocupados": ["09:00", "10:00", "14:00"],
  "total_disponivel": 7
}
```

## Banco de Dados

### Tabelas

- **usuarios** — id, nome, email (unique), senha (hash), created_at
- **clientes** — id, nome, telefone, email, created_at
- **pets** — id, nome, especie, raca, idade, cliente_id (FK)
- **agendamentos** — id, pet_id (FK), servico (CHECK), data_hora, status (CHECK), observacao, created_at

## Testes

25 testes cobrindo:

- **Auth**: registro, email duplicado, login, senha errada, campos obrigatórios
- **Clientes**: CRUD, busca, validação, 404, autenticação
- **Agendamentos**: criação, data passada, conflito de horário, serviço inválido, listagem, cancelamento, duplo cancelamento, busca por nome, disponibilidade, filtro período, CSV export, dashboard
