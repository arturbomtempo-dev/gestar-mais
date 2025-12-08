export const getInputsData = (TipoCadastro: 'Enfermeira' | 'Paciente') => {
    return [
        {
            step: 1,
            inputs: [
                {
                    name: 'nome',
                    type: 'text',
                    label: 'Nome completo',
                    placeholder: 'Digite seu nome completo',
                },
                {
                    name: TipoCadastro === 'Paciente' ? 'dataNascimento' : 'coren',
                    type: TipoCadastro === 'Paciente' ? 'date' : 'text',
                    label: TipoCadastro === 'Paciente' ? 'Data de Nascimento' : 'Numero do Coren',
                    placeholder:
                        TipoCadastro === 'Paciente'
                            ? 'Digite sua data de nascimento'
                            : 'COREN-UF-12345',
                },
                {
                    name: 'CPF',
                    type: 'text',
                    label: 'CPF',
                    placeholder: '123.456.789-12',
                },
                {
                    name: 'telefone',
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
                    name: 'CEP',
                    type: 'text',
                    label: 'CEP',
                    placeholder: '12345-678',
                },
                {
                    name: 'cidade',
                    type: 'text',
                    label: 'Cidade',
                    placeholder: 'Digite sua cidade',
                },
                {
                    name: 'logradouro',
                    type: 'text',
                    label: 'Logradouro',
                    placeholder: 'Digite o logradouro',
                },
                {
                    name: 'numero',
                    type: 'text',
                    label: 'Número',
                    placeholder: 'Digite o número',
                },
                {
                    name: 'complemento',
                    type: 'text',
                    label: 'Complemento',
                    placeholder: 'Digite o complemento (opcional)',
                },
                {
                    name: 'bairro',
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
                    name: 'confirmarEmail',
                    type: 'email',
                    label: 'Confirmar email',
                    placeholder: 'Confirme seu email',
                },
                /* {
                    name: 'senha',
                    type: 'password',
                    label: 'Senha',
                    placeholder: 'Digite sua senha',
                },
                {
                    name: 'confirmarSenha',
                    type: 'password',
                    label: 'Confirmar senha',
                    placeholder: 'Confirme sua senha',
                }, */
            ],
        },
    ];
};
