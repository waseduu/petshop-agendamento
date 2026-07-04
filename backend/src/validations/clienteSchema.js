const { z } = require('zod');

const criarClienteSchema = z.object({
  nome: z.string({ required_error: 'Nome é obrigatório' }).min(2, 'Nome deve ter no mínimo 2 caracteres'),
  telefone: z.string({ required_error: 'Telefone é obrigatório' }).min(8, 'Telefone inválido'),
  email: z.string().email('Email inválido').optional().or(z.literal('')).nullable(),
});

const atualizarClienteSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').optional(),
  telefone: z.string().min(8, 'Telefone inválido').optional(),
  email: z.string().email('Email inválido').optional().or(z.literal('')).nullable(),
});

module.exports = { criarClienteSchema, atualizarClienteSchema };
