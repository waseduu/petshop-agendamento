const { Router } = require('express');
const agendamentoController = require('../controllers/agendamentoController');
const autenticar = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { criarAgendamentoSchema, atualizarAgendamentoSchema } = require('../validations/agendamentoSchema');

const router = Router();
router.use(autenticar);

router.get('/', (req, res) => agendamentoController.listar(req, res));
router.get('/:id', (req, res) => agendamentoController.obterPorId(req, res));
router.post('/', validate(criarAgendamentoSchema), (req, res) => agendamentoController.criar(req, res));
router.put('/:id', validate(atualizarAgendamentoSchema), (req, res) => agendamentoController.atualizar(req, res));
router.patch('/:id/cancelar', (req, res) => agendamentoController.cancelar(req, res));
router.delete('/:id', (req, res) => agendamentoController.excluir(req, res));

module.exports = router;
