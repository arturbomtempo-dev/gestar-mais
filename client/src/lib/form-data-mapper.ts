import type { UserType } from '@/types/user-type';
export function convertFormDataToBackend(formData: Record<string, unknown>, userType: UserType) {
    const backendData: Record<string, unknown> = {};

    if (formData.name !== undefined) backendData.name = formData.name;
    if (formData.cpf !== undefined) backendData.cpf = formData.cpf;
    if (formData.phone !== undefined) backendData.phone = formData.phone;
    if (formData.cep !== undefined) backendData.cep = formData.cep;
    if (formData.city !== undefined) backendData.city = formData.city;
    if (formData.street !== undefined) backendData.street = formData.street;
    if (formData.number !== undefined) backendData.number = formData.number;
    if (formData.complement !== undefined) backendData.complement = formData.complement;
    if (formData.neighborhood !== undefined) backendData.neighborhood = formData.neighborhood;
    if (formData.email !== undefined) backendData.email = formData.email;

    if (
        formData.password &&
        typeof formData.password === 'string' &&
        formData.password.trim() !== '' &&
        formData.password !== '••••••••'
    ) {
        backendData.password = formData.password;
    }

    if (userType === 'NURSE') {
        if (formData.coren !== undefined) backendData.coren = formData.coren;
        if (formData.bio !== undefined) backendData.bio = formData.bio;
    } else {
        if (formData.birthDate !== undefined) {
            backendData.birthDate = formData.birthDate;
        }
    }

    return backendData;
}

export function getChangedFields(
    originalData: Record<string, unknown>,
    currentData: Record<string, unknown>,
    userType: UserType
) {
    const changedFields: Record<string, unknown> = {};
    const backendData = convertFormDataToBackend(currentData, userType);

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

    if (userType === 'NURSE') {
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

        if (newValue !== undefined && originalValue !== newValue) {
            changedFields[field] = newValue;
        }
    });

    if (backendData.password) {
        changedFields.password = backendData.password;
    }

    return changedFields;
}
