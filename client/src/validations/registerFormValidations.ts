import { z } from 'zod';

const validation_register_send = z.object({
    nome: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres.'),
    CPF: z.string().length(11, 'CPF deve ter exatamente 11 caracteres.'),
    telefone: z.string().length(11, 'Telefone deve ter exatamente 11 dígitos.'),
    CEP: z.string().length(8, 'CEP deve ter exatamente 8 dígitos.'),
    cidade: z.string().min(3, 'Cidade deve ter pelo menos 3 caracteres.'),
    logradouro: z.string().min(5, 'Logradouro deve ter pelo menos 5 caracteres.'),
    numero: z.string().min(1, 'Campo de número deve ser preenchido.'),
    complemento: z.string().optional(),
    bairro: z.string().min(3, 'Bairro deve ter pelo menos 3 caracteres.'),
    email: z.email('Deve ser um email válido.'),
    confirmarEmail: z.email('Deve ser um email válido.'),
    senha: z
        .string()
        .min(8, 'Senha deve ter pelo menos 8 caracteres.')
        .regex(
            /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).*$/,
            'Senha deve conter no minimo 8 caracteres com letra, número e caractere especial'
        ),
    confirmarSenha: z
        .string()
        .min(8, 'Senha deve ter pelo menos 8 caracteres.')
        .regex(
            /^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).*$/,
            'Senha deve conter no minimo 8 caracteres com letra, número e caractere especial'
        ),
});
const validation_register_paciente = validation_register_send
    .extend({
        dataNascimento: z
            .string()
            .min(1, 'Data de nascimento deve ser preenchida.')
            .refine((date) => {
                const dateObj = new Date(date);
                return dateObj <= new Date();
            }, 'Data de nascimento não pode ser uma data futura.'),
    })
    .refine((data) => data.email === data.confirmarEmail, {
        message: 'Os emails não coincidem.',
        path: ['confirmarEmail'],
    })
    .refine((data) => data.senha === data.confirmarSenha, {
        message: 'As senhas não coincidem.',
        path: ['confirmarSenha'],
    });

const validation_register_enfermeira = validation_register_send
    .extend({
        coren: z
            .string()
            .regex(
                /^COREN-[A-Z]{2}-\d{4,6}$/,
                'Formato de COREN inválido. Esperado: COREN-UF-XXXXX'
            ),
    })
    .refine((data) => data.email === data.confirmarEmail, {
        message: 'Os emails não coincidem.',
        path: ['confirmarEmail'],
    })
    .refine((data) => data.senha === data.confirmarSenha, {
        message: 'As senhas não coincidem.',
        path: ['confirmarSenha'],
    });

// For the nurse-created patient flow we want a schema that does not require senha/confirmarSenha
const validation_register_paciente_nurse = validation_register_paciente.omit({
    senha: true,
    confirmarSenha: true,
});

export const getValidationSchema = (
    tipoCadastro: 'Enfermeira' | 'Paciente',
    createdByNurse = false
) => {
    if (tipoCadastro === 'Paciente') {
        return createdByNurse ? validation_register_paciente_nurse : validation_register_paciente;
    }

    return validation_register_enfermeira;
};

export const default_values_register_send = {
    nome: '',
    dataNascimento: '',
    coren: '',
    CPF: '',
    telefone: '',
    CEP: '',
    cidade: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    email: '',
    confirmarEmail: '',
    senha: '',
    confirmarSenha: '',
};
