import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';

export function usePrefetch() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const prefetchRoute = (route: string) => {
        router.prefetch(route);
    };

    const prefetchUserData = (userId: string) => {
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
