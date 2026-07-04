const { Router } = require('express');
const exportController = require('../controllers/exportController');
const autenticar = require('../middleware/auth');

const router = Router();
router.use(autenticar);

router.get('/csv', (req, res) => exportController.csv(req, res));

module.exports = router;
