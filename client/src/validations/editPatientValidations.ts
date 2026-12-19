import { z } from 'zod';

export const editPatientValidation = z.object({
    name: z.string().min(1, 'Nome completo deve ser preenchido.'),
    birthDate: z
        .string()
        .min(1, 'Data de nascimento deve ser preenchida.')
        .refine((date) => {
            const dateObj = new Date(date);
            return dateObj <= new Date();
        }, 'Data de nascimento não pode ser uma data futura.'),
    cpf: z.string().min(11, 'Deve colocar um CPF válido.'),
    phone: z.string().min(10, 'Deve colocar um telefone válido.'),
    cep: z.string().min(8, 'Deve colocar um CEP válido.'),
    city: z.string().min(3, 'Cidade deve ter pelo menos 3 caracteres.'),
    street: z.string().min(1, 'Campo de Logradouro deve ser preenchido.'),
    number: z.string().min(1, 'Campo de número deve ser preenchido.'),
    complement: z.string().optional(),
    neighborhood: z.string().min(1, 'Campo de bairro deve ser preenchido.'),
    email: z.email('Deve ser um email válido.'),
    password: z.string().min(8, 'Senha deve possuir no mínimo 8 caracteres.').optional(),
});

export const defaultPatientEditValues = {
    name: 'Laura Menezes',
    birthDate: '2000-09-20',
    cpf: '14032030-00',
    phone: '31 1234-5678',
    cep: '123456-123',
    city: 'Belo Horizonte',
    street: 'Rua da Margaridas',
    number: '1000',
    complement: 'Apto 102',
    neighborhood: 'Esplanada',
    email: 'laura@gmail.com',
    password: 'Senha123',
};
