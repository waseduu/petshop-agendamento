const { z } = require('zod');

const criarAgendamentoSchema = z.object({
  pet_id: z.number({ required_error: 'Pet é obrigatório' }).int().positive(),
  servico: z.enum(['banho', 'tosa', 'consulta'], { required_error: 'Serviço inválido' }),
  data_hora: z.string({ required_error: 'Data/hora é obrigatória' }).refine(val => {
    const date = new Date(val);
    return !isNaN(date.getTime()) && date > new Date();
  }, 'Data deve ser futura'),
  observacao: z.string().optional().nullable(),
});

const atualizarAgendamentoSchema = z.object({
  pet_id: z.number().int().positive().optional(),
  servico: z.enum(['banho', 'tosa', 'consulta']).optional(),
  data_hora: z.string().refine(val => {
    const date = new Date(val);
    return !isNaN(date.getTime()) && date > new Date();
  }, 'Data deve ser futura').optional(),
  status: z.enum(['agendado', 'cancelado', 'concluido']).optional(),
  observacao: z.string().optional().nullable(),
});

module.exports = { criarAgendamentoSchema, atualizarAgendamentoSchema };
