require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');

const { getDb } = require('./database');
getDb();

const authRoutes = require('./routes/auth');
const clienteRoutes = require('./routes/clientes');
const petRoutes = require('./routes/pets');
const agendamentoRoutes = require('./routes/agendamentos');
const dashboardRoutes = require('./routes/dashboard');
const exportRoutes = require('./routes/export');
const disponibilidadeRoutes = require('./routes/disponibilidade');
const { verificarLembretes } = require('./services/lembrete');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { erro: 'Muitas requisições. Tente novamente em 15 minutos.' },
});
app.use(limiter);

app.use('/api/auth', authRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/agendamentos', agendamentoRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/export', exportRoutes);
app.use('/api/disponibilidade', disponibilidadeRoutes);

cron.schedule('0 * * * *', () => {
  verificarLembretes();
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}

module.exports = app;
