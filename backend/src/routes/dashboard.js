const { Router } = require('express');
const dashboardController = require('../controllers/dashboardController');
const autenticar = require('../middleware/auth');

const router = Router();
router.use(autenticar);

router.get('/', (req, res) => dashboardController.obter(req, res));

module.exports = router;
