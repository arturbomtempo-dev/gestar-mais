import type { UserType } from '@/types/user-type';
export const getInputsData = (userType: UserType) => {
    return [
        {
            step: 1,
            inputs: [
                {
                    name: 'name',
                    type: 'text',
                    label: 'Nome completo',
                    placeholder: 'Digite seu nome completo',
                },
                {
                    name: userType === 'PATIENT' ? 'birthDate' : 'coren',
                    type: userType === 'PATIENT' ? 'date' : 'text',
                    label: userType === 'PATIENT' ? 'Data de Nascimento' : 'Numero do Coren',
                    placeholder:
                        userType === 'PATIENT' ? 'Digite sua data de nascimento' : 'COREN-UF-12345',
                },
                {
                    name: 'cpf',
                    type: 'text',
                    label: 'CPF',
                    placeholder: '123.456.789-12',
                },
                {
                    name: 'phone',
                    type: 'tel',
                    label: 'Telefone',
                    placeholder: '(11) 91234-5678',
                },
            ],
        },
        {
            step: 2,
            inputs: [
                {
                    name: 'cep',
                    type: 'text',
                    label: 'CEP',
                    placeholder: '12345-678',
                },
                {
                    name: 'city',
                    type: 'text',
                    label: 'Cidade',
                    placeholder: 'Digite sua cidade',
                },
                {
                    name: 'street',
                    type: 'text',
                    label: 'Logradouro',
                    placeholder: 'Digite o logradouro',
                },
                {
                    name: 'number',
                    type: 'text',
                    label: 'Número',
                    placeholder: 'Digite o número',
                },
                {
                    name: 'complement',
                    type: 'text',
                    label: 'Complemento',
                    placeholder: 'Digite o complemento (opcional)',
                },
                {
                    name: 'neighborhood',
                    type: 'text',
                    label: 'Bairro',
                    placeholder: 'Digite o bairro',
                },
            ],
        },
        {
            step: 3,
            inputs: [
                {
                    name: 'email',
                    type: 'email',
                    label: 'Email',
                    placeholder: 'Digite seu email',
                },
                {
                    name: 'confirmEmail',
                    type: 'email',
                    label: 'Confirmar email',
                    placeholder: 'Confirme seu email',
                },
            ],
        },
    ];
};
