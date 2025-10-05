import { useState, useEffect } from 'react'
import { api } from '@/lib/axios'
import { useAuth } from './use-auth'

export interface UserData {
    id: string
    name: string
    email: string
    cpf: string
    phone: string
    cep: string
    street: string
    number: string
    complement?: string
    neighborhood: string
    city: string
    role: 'NURSE' | 'PATIENT' | 'ADMIN'
    coren?: string
    birthDate?: string
    imageUrl?: string
}

export function useUserData() {
    const { user } = useAuth()
    const [userData, setUserData] = useState<UserData | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const fetchUserData = async () => {
        if (!user?.sub) {
            setError('Usuário não autenticado')
            return
        }

        try {
            setLoading(true)
            setError(null)

            const response = await api.get(`/users/${user.sub}`)
            setUserData(response.data)
        } catch (err: unknown) {
            console.error('Erro ao buscar dados do usuário:', err)
            const error = err as { response?: { data?: { message?: string } } }
            setError(error.response?.data?.message || 'Erro ao carregar dados do usuário')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (user?.sub) {
            fetchUserData()
        }
    }, [user?.sub])

    return {
        userData,
        loading,
        error,
        refetch: fetchUserData,
    }
}
