export function convertFormDataToBackend(
    formData: Record<string, unknown>,
    tipoEdicao: 'Enfermeira' | 'Paciente'
) {
    const backendData: Record<string, unknown> = {};

    if (formData.nome !== undefined) backendData.name = formData.nome;
    if (formData.CPF !== undefined) backendData.cpf = formData.CPF;
    if (formData.telefone !== undefined) backendData.phone = formData.telefone;
    if (formData.CEP !== undefined) backendData.cep = formData.CEP;
    if (formData.cidade !== undefined) backendData.city = formData.cidade;
    if (formData.logradouro !== undefined) backendData.street = formData.logradouro;
    if (formData.numero !== undefined) backendData.number = formData.numero;
    if (formData.complemento !== undefined) backendData.complement = formData.complemento;
    if (formData.bairro !== undefined) backendData.neighborhood = formData.bairro;
    if (formData.email !== undefined) backendData.email = formData.email;

    if (
        formData.senha &&
        typeof formData.senha === 'string' &&
        formData.senha.trim() !== '' &&
        formData.senha !== '••••••••'
    ) {
        backendData.password = formData.senha;
    }

    if (tipoEdicao === 'Enfermeira') {
        if (formData.coren !== undefined) backendData.coren = formData.coren;
        if (formData.bio !== undefined) backendData.bio = formData.bio;
    } else {
        if (formData.dataNascimento !== undefined) {
            backendData.birthDate = formData.dataNascimento;
        }
    }

    return backendData;
}

export function getChangedFields(
    originalData: Record<string, unknown>,
    currentData: Record<string, unknown>,
    tipoEdicao: 'Enfermeira' | 'Paciente'
) {
    const changedFields: Record<string, unknown> = {};
    const backendData = convertFormDataToBackend(currentData, tipoEdicao);

    console.log('getChangedFields - originalData:', originalData);
    console.log('getChangedFields - currentData:', currentData);
    console.log('getChangedFields - backendData:', backendData);

    const fieldsToCompare = [
        'name',
        'cpf',
        'phone',
        'cep',
        'city',
        'street',
        'number',
        'complement',
        'neighborhood',
        'email',
    ];

    if (tipoEdicao === 'Enfermeira') {
        fieldsToCompare.push('coren');
        fieldsToCompare.push('bio');
    } else {
        fieldsToCompare.push('birthDate');
    }

    fieldsToCompare.forEach((field) => {
        let originalValue = originalData?.[field];
        const newValue = backendData[field];

        if (
            field === 'birthDate' &&
            originalValue &&
            typeof originalValue === 'string' &&
            originalValue.includes('T')
        ) {
            originalValue = originalValue.split('T')[0];
        }

        console.log(`Comparando campo ${field}:`, {
            original: originalValue,
            novo: newValue,
            saoIguais: originalValue === newValue,
            novoEhUndefined: newValue === undefined,
        });

        if (newValue !== undefined && originalValue !== newValue) {
            console.log(`Campo ${field} foi alterado: ${originalValue} -> ${newValue}`);
            changedFields[field] = newValue;
        }
    });

    if (backendData.password) {
        changedFields.password = backendData.password;
    }

    return changedFields;
}
