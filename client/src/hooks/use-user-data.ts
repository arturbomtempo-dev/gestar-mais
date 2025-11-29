import { api } from '@/lib/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './use-auth';

export interface UserData {
    id: string;
    name: string;
    email: string;
    cpf: string;
    phone: string;
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    role: 'NURSE' | 'PATIENT' | 'ADMIN';
    status?: 'APPROVED' | 'PENDING' | 'REJECTED' | 'DEACTIVATED';
    coren?: string;
    birthDate?: string;
    imageUrl?: string;
    bio?: string;
    services?: Array<{
        id: string;
        title: string;
        description?: string;
        value?: number;
        imageUrl?: string;
    }>;
}
export function useUserData() {
    const { user } = useAuth();

    const result = useQuery({
        queryKey: ['user', user?.sub],
        queryFn: async () => {
            if (!user?.sub) throw new Error('Usuário não autenticado');
            const response = await api.get(`/users/${user.sub}`);
            return response.data as UserData;
        },
        enabled: !!user?.sub,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
    });

    return {
        userData: result.data || null,
        loading: result.isLoading,
        error: result.error?.message || null,
        refetch: result.refetch,
        data: result.data,
        isLoading: result.isLoading,
        isError: result.isError,
        isFetching: result.isFetching,
    };
}

export function useNurses(limit?: number) {
    return useQuery({
        queryKey: ['nurses', limit],
        queryFn: async () => {
            const params = limit ? `?limit=${limit}` : '';
            const response = await api.get(`/users/nurses${params}`);
            return response.data as UserData[];
        },
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });
}

export function useAllNurses() {
    return useQuery({
        queryKey: ['all-nurses'],
        queryFn: async () => {
            const response = await api.get('/users/admin/nurses');
            return response.data as UserData[];
        },
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
    });
}

export function useApproveNurse() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (nurseId: string) => {
            const response = await api.patch(`/users/nurses/${nurseId}/approve`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['all-nurses'] });
            queryClient.invalidateQueries({ queryKey: ['nurses'] });
        },
    });
}

export function useRejectNurse() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (nurseId: string) => {
            const response = await api.patch(`/users/nurses/${nurseId}/reject`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['all-nurses'] });
            queryClient.invalidateQueries({ queryKey: ['nurses'] });
        },
    });
}

export function useDeactivateNurse() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (nurseId: string) => {
            const response = await api.patch(`/users/nurses/${nurseId}/deactivate`);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user'] });
            queryClient.invalidateQueries({ queryKey: ['nurses'] });
        },
    });
}

export function useInvalidateUserData() {
    const queryClient = useQueryClient();

    return () => {
        queryClient.invalidateQueries({ queryKey: ['user'] });
    };
}
