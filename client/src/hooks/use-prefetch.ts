import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';

// Hook para prefetch inteligente de rotas
export function usePrefetch() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const prefetchRoute = (route: string) => {
        // Prefetch da rota do Next.js
        router.prefetch(route);
    };

    const prefetchUserData = (userId: string) => {
        // Prefetch dos dados do usuário
        queryClient.prefetchQuery({
            queryKey: ['user', userId],
            queryFn: async () => {
                const response = await api.get(`/users/${userId}`);
                return response.data;
            },
            staleTime: 5 * 60 * 1000,
        });
    };

    const prefetchNurses = (limit?: number) => {
        // Prefetch das enfermeiras
        queryClient.prefetchQuery({
            queryKey: ['nurses', limit],
            queryFn: async () => {
                const params = limit ? `?limit=${limit}` : '';
                const response = await api.get(`/users/nurses${params}`);
                return response.data;
            },
            staleTime: 10 * 60 * 1000,
        });
    };

    return {
        prefetchRoute,
        prefetchUserData,
        prefetchNurses,
    };
}
