import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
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

export interface Nurse {
    id: string
    name: string
    imageUrl?: string
}

// Hook principal para dados do usuário atual (com React Query)
export function useUserData() {
    const { user } = useAuth()
    
    const result = useQuery({
        queryKey: ['user', user?.sub],
        queryFn: async () => {
            if (!user?.sub) throw new Error('Usuário não autenticado')
            const response = await api.get(`/users/${user.sub}`)
            return response.data as UserData
        },
        enabled: !!user?.sub,
        staleTime: 5 * 60 * 1000, // 5 minutos
        gcTime: 10 * 60 * 1000, // 10 minutos
    })

    // Compatibilidade com API anterior
    return {
        userData: result.data || null,
        loading: result.isLoading,
        error: result.error?.message || null,
        refetch: result.refetch,
        // Novos campos do React Query
        data: result.data,
        isLoading: result.isLoading,
        isError: result.isError,
        isFetching: result.isFetching,
    }
}

// Hook para buscar enfermeiras (com cache)
export function useNurses(limit?: number) {
    return useQuery({
        queryKey: ['nurses', limit],
        queryFn: async () => {
            const params = limit ? `?limit=${limit}` : ''
            const response = await api.get(`/users/nurses${params}`)
            return response.data as Nurse[]
        },
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000, 
    })
}

// Hook para invalidar cache do usuário (usar no ProfileContext)
export function useInvalidateUserData() {
    const queryClient = useQueryClient()
    
    return () => {
        queryClient.invalidateQueries({ queryKey: ['user'] })
    }
}
