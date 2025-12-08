import { z } from 'zod';

export const step1ValidationPaciente = z.object({
    nome: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres.'),
    dataNascimento: z
        .string()
        .min(1, 'Data de nascimento deve ser preenchida.')
        .refine((date) => {
            const dateObj = new Date(date);
            return dateObj <= new Date();
        }, 'Data de nascimento não pode ser uma data futura.'),
    CPF: z.string().length(11, 'CPF deve ter exatamente 11 caracteres.'),
    telefone: z.string().length(11, 'Telefone deve ter exatamente 11 dígitos.'),
});

export const step1ValidationEnfermeira = z.object({
    nome: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres.'),
    coren: z
        .string()
        .regex(/^COREN-[A-Z]{2}-\d{4,6}$/, 'Formato de COREN inválido. Esperado: COREN-UF-XXXXX'),
    CPF: z.string().length(11, 'CPF deve ter exatamente 11 caracteres.'),
    telefone: z.string().length(11, 'Telefone deve ter exatamente 11 dígitos.'),
});

export const step2Validation = z.object({
    CEP: z.string().length(8, 'CEP deve ter exatamente 8 dígitos.'),
    cidade: z.string().min(3, 'Cidade deve ter pelo menos 3 caracteres.'),
    logradouro: z.string().min(5, 'Logradouro deve ter pelo menos 5 caracteres.'),
    numero: z.string().min(1, 'Campo de número deve ser preenchido.'),
    complemento: z.string().optional(),
    bairro: z.string().min(3, 'Bairro deve ter pelo menos 3 caracteres.'),
});

export const step3Validation = z
    .object({
        email: z.email('Deve ser um email válido.'),
        confirmarEmail: z.email('Deve ser um email válido.'),
        senha: z
            .string()
            .min(8, 'Senha deve ter pelo menos 8 caracteres.')
            .regex(
                /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{8,}$/,
                'Senha deve conter pelo menos 1 letra, 1 número e 1 caractere especial.'
            ),
        confirmarSenha: z.string().min(8, 'Senha deve possuir no mínimo 8 caracteres.'),
    })
    .refine((data) => data.email === data.confirmarEmail, {
        message: 'Os emails não coincidem.',
        path: ['confirmarEmail'],
    })
    .refine((data) => data.senha === data.confirmarSenha, {
        message: 'As senhas não coincidem.',
        path: ['confirmarSenha'],
    });

export const getStepValidation = (step: number, tipoCadastro: 'Enfermeira' | 'Paciente') => {
    if (step === 0) {
        return tipoCadastro === 'Paciente' ? step1ValidationPaciente : step1ValidationEnfermeira;
    } else if (step === 1) {
        return step2Validation;
    } else if (step === 2) {
        return step3Validation;
    }
    return z.object({});
};
