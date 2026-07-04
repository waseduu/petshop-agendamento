const { Router } = require('express');
const clienteController = require('../controllers/clienteController');
const autenticar = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { criarClienteSchema, atualizarClienteSchema } = require('../validations/clienteSchema');

const router = Router();
router.use(autenticar);

router.get('/', (req, res) => clienteController.listar(req, res));
router.get('/:id', (req, res) => clienteController.obterPorId(req, res));
router.post('/', validate(criarClienteSchema), (req, res) => clienteController.criar(req, res));
router.put('/:id', validate(atualizarClienteSchema), (req, res) => clienteController.atualizar(req, res));
router.delete('/:id', (req, res) => clienteController.excluir(req, res));

module.exports = router;
