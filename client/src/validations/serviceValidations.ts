import { z } from 'zod';

export const serviceFormSchema = z.object({
    title: z
        .string()
        .min(1, 'Título é obrigatório')
        .max(100, 'Título deve ter no máximo 100 caracteres'),
    description: z
        .string()
        .min(1, 'Descrição é obrigatória')
        .max(500, 'Descrição deve ter no máximo 500 caracteres'),
    prerequisites: z.string().optional(),
    price: z
        .string()
        .min(1, 'Valor é obrigatório')
        .refine(
            (val) => !isNaN(Number(val)) && Number(val) > 0,
            'Valor deve ser um número positivo'
        ),
    duration: z
        .string()
        .min(1, 'Duração é obrigatória')
        .refine(
            (val) => !isNaN(Number(val)) && Number(val) > 0,
            'Duração deve ser um número positivo'
        ),
    modality: z.enum(['PRESENCIAL', 'ONLINE', 'HIBRIDO'], {
        message: 'Modalidade é obrigatória',
    }),
    categories: z.array(z.string()).min(1, 'Selecione pelo menos uma categoria'),
});

export type ServiceFormData = z.infer<typeof serviceFormSchema>;

// Valores padrão para o formulário
export const defaultServiceValues: ServiceFormData = {
    title: '',
    description: '',
    prerequisites: '',
    price: '',
    duration: '',
    modality: 'PRESENCIAL',
    categories: [],
};
