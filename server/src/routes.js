const express = require('express');
const {
  loginUser,
  listClients,
  createClient,
  listPets,
  createPet,
  getAppointments,
  createAppointment,
  cancelAppointment,
  getAvailability,
  getDashboard,
  exportAppointmentsCsv,
  sendWhatsAppReminder,
} = require('./services');

function authMiddleware(req, res, next) {
  if (req.path === '/auth/login') {
    return next();
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';

  if (!token) {
    return res.status(401).json({ error: 'Token de acesso ausente' });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'petshop-secret');
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

function createRouter() {
  const router = express.Router();
  router.use(authMiddleware);

  router.post('/auth/login', (req, res) => {
    try {
      const { email, password } = req.body;
      const result = loginUser(email, password);
      res.json(result);
    } catch (error) {
      res.status(401).json({ error: error.message });
    }
  });

  router.get('/clients', (req, res) => {
    res.json(listClients());
  });

  router.post('/clients', (req, res) => {
    try {
      res.status(201).json(createClient(req.body));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  router.get('/pets', (req, res) => {
    res.json(listPets());
  });

  router.post('/pets', (req, res) => {
    try {
      res.status(201).json(createPet(req.body));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  router.get('/appointments', (req, res) => {
    const filters = {
      start: req.query.start,
      end: req.query.end,
      status: req.query.status,
      search: req.query.search,
    };
    res.json(getAppointments(filters));
  });

  router.post('/appointments', (req, res) => {
    try {
      res.status(201).json(createAppointment(req.body));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  router.patch('/appointments/:id/cancel', (req, res) => {
    try {
      res.json(cancelAppointment(req.params.id));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  router.get('/availability', (req, res) => {
    res.json(getAvailability(req.query.date));
  });

  router.get('/dashboard', (req, res) => {
    res.json(getDashboard());
  });

  router.get('/appointments/export', (req, res) => {
    res.type('text/csv').send(exportAppointmentsCsv());
  });

  router.post('/appointments/:id/remind', (req, res) => {
    try {
      res.json(sendWhatsAppReminder(req.params.id));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  return router;
}

module.exports = { createRouter };
