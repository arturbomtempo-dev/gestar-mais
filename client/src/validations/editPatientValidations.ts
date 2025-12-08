import { z } from 'zod';

export const editPatientValidation = z.object({
    nome: z.string().min(1, 'Nome completo deve ser preenchido.'),
    dataNascimento: z
        .string()
        .min(1, 'Data de nascimento deve ser preenchida.')
        .refine((date) => {
            const dateObj = new Date(date);
            return dateObj <= new Date();
        }, 'Data de nascimento não pode ser uma data futura.'),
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
});

export const defaultPatientEditValues = {
    nome: 'Laura Menezes',
    dataNascimento: '2000-09-20',
    CPF: '14032030-00',
    telefone: '31 1234-5678',
    CEP: '123456-123',
    cidade: 'Belo Horizonte',
    logradouro: 'Rua da Margaridas',
    numero: '1000',
    complemento: 'Apto 102',
    bairro: 'Esplanada',
    email: 'laura@gmail.com',
    senha: 'Senha123',
};
