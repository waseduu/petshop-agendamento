require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { createRouter } = require('./routes');
const { scheduleReminders } = require('./services');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/api', createRouter());

app.use(express.static(path.join(__dirname, '..', '..', 'client', 'dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', '..', 'client', 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
});

scheduleReminders();
