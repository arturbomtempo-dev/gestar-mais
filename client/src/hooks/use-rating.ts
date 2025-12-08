import { api } from '@/lib/axios';
import { useQuery } from '@tanstack/react-query';

export type Rating = {
    id: string;
    nurseId: string;
    patientId: string;
    appointmentId: string;
    score: number;
    comment: string;
    createdAt: string;
    updatedAt: string;
};

export function useRating(nurseId?: string) {
    return useQuery({
        queryKey: ['ratings', nurseId],
        queryFn: async () => {
            const endpoint = nurseId ? `/rating/nurse/${nurseId}` : '/rating';
            const response = await api.get(endpoint);
            return response.data as Rating[];
        },
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
    });
}
