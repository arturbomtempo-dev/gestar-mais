import { Placeholder } from "phosphor-react";

type EditInputField = {
    name: string;
    type: string;
    label: string;
    placeholder: string;
    readonly?: boolean;
};

export const getEditInputsData = (TipoEdicao: 'Enfermeira' | 'Paciente'): EditInputField[] => {
    const commonFields = [
        {
            name: 'nome',
            type: 'text',
            label: 'Nome',
            placeholder: 'Digite o nome completo',
        },
        {
            name: 'CPF',
            type: 'text',
            label: 'CPF',
            placeholder: 'Digite o CPF',
        },
        {
            name: 'telefone',
            type: 'tel',
            label: 'Telefone',
            placeholder: 'Digite o telefone',
        },
        {
            name: 'CEP',
            type: 'text',
            label: 'CEP',
            placeholder: 'Digite o CEP',
        },
        {
            name: 'cidade',
            type: 'text',
            label: 'Cidade',
            placeholder: 'Digite a cidade',
        },
        {
            name: 'logradouro',
            type: 'text',
            label: 'Endereço (Logradouro)',
            placeholder: 'Digite o logradouro',
        },
        {
            name: 'numero',
            type: 'text',
            label: 'Número',
            placeholder: 'Digite o número',
        },
        {
            name: 'bairro',
            type: 'text',
            label: 'Bairro',
            placeholder: 'Digite o bairro',
        },
        {
            name: 'complemento',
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
            name: 'senha',
            type: 'password',
            label: 'Senha',
            placeholder: 'Senha do usuário',
            readonly: true, // Campo readonly, mas mostra senha real
        },
    ];

    // Inserir campo específico após CPF (posição 1)
    const specificField =
        TipoEdicao === 'Paciente'
            ? {
                  name: 'dataNascimento',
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

    // Inserir o campo específico na posição correta
    const fieldsWithSpecific = [
        ...commonFields.slice(0, 2), // nome, CPF
        specificField,
        ...commonFields.slice(2), // resto dos campos
    ];

    return fieldsWithSpecific;
};
