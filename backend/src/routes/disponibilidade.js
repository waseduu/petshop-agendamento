const { Router } = require('express');
const disponibilidadeController = require('../controllers/disponibilidadeController');
const autenticar = require('../middleware/auth');

const router = Router();
router.use(autenticar);

router.get('/', (req, res) => disponibilidadeController.consultar(req, res));

module.exports = router;
