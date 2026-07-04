const { z } = require('zod');

const criarPetSchema = z.object({
  nome: z.string({ required_error: 'Nome do pet é obrigatório' }).min(1, 'Nome do pet é obrigatório'),
  especie: z.enum(['cachorro', 'gato', 'outro'], { required_error: 'Espécie inválida' }),
  raca: z.string().optional().nullable(),
  idade: z.number().int().positive('Idade deve ser positiva').optional().nullable(),
  cliente_id: z.number({ required_error: 'Cliente é obrigatório' }).int().positive(),
});

const atualizarPetSchema = z.object({
  nome: z.string().min(1, 'Nome do pet é obrigatório').optional(),
  especie: z.enum(['cachorro', 'gato', 'outro']).optional(),
  raca: z.string().optional().nullable(),
  idade: z.number().int().positive('Idade deve ser positiva').optional().nullable(),
  cliente_id: z.number().int().positive().optional(),
});

module.exports = { criarPetSchema, atualizarPetSchema };
