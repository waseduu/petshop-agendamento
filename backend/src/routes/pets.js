const { Router } = require('express');
const petController = require('../controllers/petController');
const autenticar = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { criarPetSchema, atualizarPetSchema } = require('../validations/petSchema');

const router = Router();
router.use(autenticar);

router.get('/', (req, res) => petController.listar(req, res));
router.get('/:id', (req, res) => petController.obterPorId(req, res));
router.get('/cliente/:clienteId', (req, res) => petController.porCliente(req, res));
router.post('/', validate(criarPetSchema), (req, res) => petController.criar(req, res));
router.put('/:id', validate(atualizarPetSchema), (req, res) => petController.atualizar(req, res));
router.delete('/:id', (req, res) => petController.excluir(req, res));

module.exports = router;
