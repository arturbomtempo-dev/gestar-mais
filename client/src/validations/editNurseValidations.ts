import { z } from 'zod';

export const editNurseValidation = z.object({
    name: z.string().min(1, 'Nome completo deve ser preenchido.'),
    coren: z.string().min(1, 'COREN deve ser preenchido.'),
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
    bio: z.string().optional(),
});

export const defaultNurseEditValues = {
    name: 'Milena Aparecida',
    coren: '45454545',
    cpf: '12345678-00',
    phone: '31 1234-5678',
    cep: '123456-123',
    city: 'Belo Horizonte',
    street: 'Rua da Margaridas',
    number: '1220',
    complement: 'Sala 5',
    neighborhood: 'Esplanada',
    email: 'milenaparecida@gmail.com',
    password: 'Senha123',
    bio: '',
};
