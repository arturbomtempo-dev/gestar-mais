import { z } from 'zod';

export const editNurseValidation = z.object({
    nome: z.string().min(1, 'Nome completo deve ser preenchido.'),
    coren: z.string().min(1, 'COREN deve ser preenchido.'),
    CPF: z.string().min(11, 'Deve colocar um CPF válido.'),
    telefone: z.string().min(10, 'Deve colocar um telefone válido.'),
    CEP: z.string().min(8, 'Deve colocar um CEP válido.'),
    cidade: z.string().min(3, 'Cidade deve ter pelo menos 3 caracteres.'),
    logradouro: z.string().min(1, 'Campo de Logradouro deve ser preenchido.'),
    numero: z.string().min(1, 'Campo de número deve ser preenchido.'),
    complemento: z.string().optional(),
    bairro: z.string().min(1, 'Campo de bairro deve ser preenchido.'),
    email: z.email('Deve ser um email válido.'),
    senha: z.string().min(8, 'Senha deve possuir no mínimo 8 caracteres.').optional(),
    bio: z.string().optional(),
});

export const defaultNurseEditValues = {
    nome: 'Milena Aparecida',
    coren: '45454545',
    CPF: '12345678-00',
    telefone: '31 1234-5678',
    CEP: '123456-123',
    cidade: 'Belo Horizonte',
    logradouro: 'Rua da Margaridas',
    numero: '1220',
    complemento: 'Sala 5',
    bairro: 'Esplanada',
    email: 'milenaparecida@gmail.com',
    senha: 'Senha123',
    bio: '',
};
