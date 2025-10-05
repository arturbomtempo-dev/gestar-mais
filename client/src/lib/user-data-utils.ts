import { UserData } from '@/hooks/use-user-data'

export function convertUserDataToFormData(
    userData: UserData,
    tipoEdicao: 'Enfermeira' | 'Paciente'
) {
    const baseFormData = {
        nome: userData.name || '',
        CPF: userData.cpf || '',
        telefone: userData.phone || '',
        CEP: userData.cep || '',
        cidade: userData.city || '',
        logradouro: userData.street || '',
        numero: userData.number || '',
        complemento: userData.complement || '',
        bairro: userData.neighborhood || '',
        email: userData.email || '',
        senha: '',
    }

    if (tipoEdicao === 'Enfermeira') {
        return {
            ...baseFormData,
            coren: userData.coren || '',
        }
    } else {
        const birthDate = userData.birthDate
            ? new Date(userData.birthDate).toISOString().split('T')[0]
            : ''

        return {
            ...baseFormData,
            dataNascimento: birthDate,
        }
    }
}

/**
 * Obtém as informações de exibição do usuário baseado no tipo e nos dados
 */
export function getUserDisplayInfo(
    userData: UserData | null,
    tipoEdicao: 'Enfermeira' | 'Paciente'
) {
    if (!userData) {
        return tipoEdicao === 'Enfermeira'
            ? {
                  nome: 'Enfermeira',
                  subtitulo: 'Enfermeira Obstetra',
                  iniciais: 'EN',
                  altFoto: 'Foto da enfermeira',
              }
            : {
                  nome: 'Gestante',
                  subtitulo: 'Gestante',
                  iniciais: 'GE',
                  altFoto: 'Foto da gestante',
              }
    }

    const iniciais = userData.name
        .split(' ')
        .map((word) => word.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase()

    return {
        nome: userData.name,
        subtitulo: tipoEdicao === 'Enfermeira' ? 'Enfermeira Obstetra' : 'Gestante',
        iniciais,
        altFoto: `Foto ${tipoEdicao === 'Enfermeira' ? 'da enfermeira' : 'da gestante'}`,
        imageUrl: userData.imageUrl,
    }
}
