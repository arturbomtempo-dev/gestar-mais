import type { UserType } from '@/types/user-type';
type EditInputField = {
    name: string;
    type: string;
    label: string;
    placeholder: string;
    readonly?: boolean;
};

export const getEditInputsData = (userType: UserType): EditInputField[] => {
    const commonFields = [
        {
            name: 'name',
            type: 'text',
            label: 'Nome',
            placeholder: 'Digite o nome completo',
        },
        {
            name: 'cpf',
            type: 'text',
            label: 'CPF',
            placeholder: 'Digite o CPF',
        },
        {
            name: 'phone',
            type: 'tel',
            label: 'Telefone',
            placeholder: 'Digite o telefone',
        },
        {
            name: 'cep',
            type: 'text',
            label: 'CEP',
            placeholder: 'Digite o CEP',
        },
        {
            name: 'city',
            type: 'text',
            label: 'Cidade',
            placeholder: 'Digite a cidade',
        },
        {
            name: 'street',
            type: 'text',
            label: 'Endereço (Logradouro)',
            placeholder: 'Digite o logradouro',
        },
        {
            name: 'number',
            type: 'text',
            label: 'Número',
            placeholder: 'Digite o número',
        },
        {
            name: 'neighborhood',
            type: 'text',
            label: 'Bairro',
            placeholder: 'Digite o bairro',
        },
        {
            name: 'complement',
            type: 'text',
            label: 'Complemento',
            placeholder: 'Digite o complemento (opcional)',
        },
        {
            name: 'email',
            type: 'email',
            label: 'Email',
            placeholder: 'Digite o email',
        },
        {
            name: 'password',
            type: 'password',
            label: 'Senha',
            placeholder: 'Senha do usuário',
            readonly: true,
        },
    ];

    const specificField =
        userType === 'PATIENT'
            ? {
                  name: 'birthDate',
                  type: 'date',
                  label: 'Data de Nascimento',
                  placeholder: '',
              }
            : {
                  name: 'coren',
                  type: 'text',
                  label: 'Número do COREN',
                  placeholder: '',
                  readonly: true,
              };

    const fieldsWithSpecific = [
        ...commonFields.slice(0, 2),
        specificField,
        ...commonFields.slice(2),
    ];

    return fieldsWithSpecific;
};
