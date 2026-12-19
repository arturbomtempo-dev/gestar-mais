import type { UserType } from '@/types/user-type';
import { z } from 'zod';

export const step1PatientValidation = z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres.'),
    birthDate: z
        .string()
        .min(1, 'Data de nascimento deve ser preenchida.')
        .refine((date) => {
            const dateObj = new Date(date);
            return dateObj <= new Date();
        }, 'Data de nascimento não pode ser uma data futura.'),
    cpf: z.string().length(11, 'CPF deve ter exatamente 11 caracteres.'),
    phone: z.string().length(11, 'Telefone deve ter exatamente 11 dígitos.'),
});

export const step1NurseValidation = z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres.'),
    coren: z
        .string()
        .regex(/^COREN-[A-Z]{2}-\d{4,6}$/, 'Formato de COREN inválido. Esperado: COREN-UF-XXXXX'),
    cpf: z.string().length(11, 'CPF deve ter exatamente 11 caracteres.'),
    phone: z.string().length(11, 'Telefone deve ter exatamente 11 dígitos.'),
});

export const step2Validation = z.object({
    cep: z.string().length(8, 'CEP deve ter exatamente 8 dígitos.'),
    city: z.string().min(3, 'Cidade deve ter pelo menos 3 caracteres.'),
    street: z.string().min(5, 'Logradouro deve ter pelo menos 5 caracteres.'),
    number: z.string().min(1, 'Campo de número deve ser preenchido.'),
    complement: z.string().optional(),
    neighborhood: z.string().min(3, 'Bairro deve ter pelo menos 3 caracteres.'),
});

export const step3Validation = z
    .object({
        email: z.email('Deve ser um email válido.'),
        confirmEmail: z.email('Deve ser um email válido.'),
        password: z
            .string()
            .min(8, 'Senha deve ter pelo menos 8 caracteres.')
            .regex(
                /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).{8,}$/,
                'Senha deve conter pelo menos 1 letra, 1 número e 1 caractere especial.'
            ),
        confirmPassword: z.string().min(8, 'Senha deve possuir no mínimo 8 caracteres.'),
    })
    .refine((data) => data.email === data.confirmEmail, {
        message: 'Os emails não coincidem.',
        path: ['confirmEmail'],
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'As senhas não coincidem.',
        path: ['confirmPassword'],
    });

export const getStepValidation = (step: number, userType: UserType) => {
    if (step === 0) {
        return userType === 'PATIENT' ? step1PatientValidation : step1NurseValidation;
    } else if (step === 1) {
        return step2Validation;
    } else if (step === 2) {
        return step3Validation;
    }
    return z.object({});
};
