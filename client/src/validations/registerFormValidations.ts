import type { UserType } from '@/types/user-type';
import { z } from 'zod';

const baseRegisterSchema = z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres.'),
    cpf: z.string().length(11, 'CPF deve ter exatamente 11 caracteres.'),
    phone: z.string().length(11, 'Telefone deve ter exatamente 11 dígitos.'),
    cep: z.string().length(8, 'CEP deve ter exatamente 8 dígitos.'),
    city: z.string().min(3, 'Cidade deve ter pelo menos 3 caracteres.'),
    street: z.string().min(5, 'Logradouro deve ter pelo menos 5 caracteres.'),
    number: z.string().min(1, 'Campo de número deve ser preenchido.'),
    complement: z.string().optional(),
    neighborhood: z.string().min(3, 'Bairro deve ter pelo menos 3 caracteres.'),
    email: z.email('Deve ser um email válido.'),
    confirmEmail: z.email('Deve ser um email válido.'),
    password: z
        .string()
        .min(8, 'Senha deve ter pelo menos 8 caracteres.')
        .regex(
            /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).*$/,
            'Senha deve conter no minimo 8 caracteres com letra, número e caractere especial'
        ),
    confirmPassword: z
        .string()
        .min(8, 'Senha deve ter pelo menos 8 caracteres.')
        .regex(
            /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).*$/,
            'Senha deve conter no minimo 8 caracteres com letra, número e caractere especial'
        ),
});
const patientRegisterSchema = baseRegisterSchema
    .extend({
        birthDate: z
            .string()
            .min(1, 'Data de nascimento deve ser preenchida.')
            .refine((date) => {
                const dateObj = new Date(date);
                return dateObj <= new Date();
            }, 'Data de nascimento não pode ser uma data futura.'),
    })
    .refine((data) => data.email === data.confirmEmail, {
        message: 'Os emails não coincidem.',
        path: ['confirmEmail'],
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'As senhas não coincidem.',
        path: ['confirmPassword'],
    });

const nurseRegisterSchema = baseRegisterSchema
    .extend({
        coren: z
            .string()
            .regex(
                /^COREN-[A-Z]{2}-\d{4,6}$/,
                'Formato de COREN inválido. Esperado: COREN-UF-XXXXX'
            ),
    })
    .refine((data) => data.email === data.confirmEmail, {
        message: 'Os emails não coincidem.',
        path: ['confirmEmail'],
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'As senhas não coincidem.',
        path: ['confirmPassword'],
    });

const nurseCreatedPatientRegisterSchema = patientRegisterSchema.omit({
    password: true,
    confirmPassword: true,
});

export const getValidationSchema = (userType: UserType, createdByNurse = false) => {
    if (userType === 'PATIENT') {
        return createdByNurse ? nurseCreatedPatientRegisterSchema : patientRegisterSchema;
    }

    return nurseRegisterSchema;
};

export const registerDefaultValues = {
    name: '',
    birthDate: '',
    coren: '',
    cpf: '',
    phone: '',
    cep: '',
    city: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    email: '',
    confirmEmail: '',
    password: '',
    confirmPassword: '',
};
