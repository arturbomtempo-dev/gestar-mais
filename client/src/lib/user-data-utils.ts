import type { UserType } from '@/types/user-type';
import { UserData } from '@/hooks/use-user-data';

export function convertUserDataToFormData(userData: UserData, userType: UserType) {
    const baseFormData = {
        name: userData.name || '',
        cpf: userData.cpf || '',
        phone: userData.phone || '',
        cep: userData.cep || '',
        city: userData.city || '',
        street: userData.street || '',
        number: userData.number || '',
        complement: userData.complement || '',
        neighborhood: userData.neighborhood || '',
        email: userData.email || '',
        password: '',
    };

    if (userType === 'NURSE') {
        return {
            ...baseFormData,
            coren: userData.coren || '',
            bio: userData.bio || '',
        };
    } else {
        const birthDate = userData.birthDate
            ? new Date(userData.birthDate).toISOString().split('T')[0]
            : '';

        return {
            ...baseFormData,
            birthDate: birthDate,
        };
    }
}

export function getUserDisplayInfo(userData: UserData | null, userType: UserType) {
    if (!userData) {
        return userType === 'NURSE'
            ? {
                  name: 'Enfermeira',
                  subtitle: 'Enfermeira Obstetra',
                  initials: 'EN',
                  photoAlt: 'Foto da enfermeira',
              }
            : {
                  name: 'Gestante',
                  subtitle: 'Gestante',
                  initials: 'GE',
                  photoAlt: 'Foto da gestante',
              };
    }

    const initials = userData.name
        .split(' ')
        .map((word) => word.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return {
        name: userData.name,
        subtitle: userType === 'NURSE' ? 'Enfermeira Obstetra' : 'Gestante',
        initials,
        photoAlt: `Foto ${userType === 'NURSE' ? 'da enfermeira' : 'da gestante'}`,
        imageUrl: userData.imageUrl,
    };
}
