import type { Modality } from '@/types/modality';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { useQuery, useQueryClient } from '@tanstack/react-query';

type Category = {
    id: string;
    name: string;
    color: string;
};

type ServiceResponse = {
    id: string;
    title: string;
    description: string;
    value: number;
    duration: number;
    modality: Modality;
    active: boolean;
    imageUrl?: string;
    prerequisite?: string;
    categoryServices?: {
        category: {
            id: string;
            title: string;
        };
    }[];
};

export type Service = {
    id: string;
    title: string;
    description: string;
    value: number;
    duration: number;
    modality: Modality;
    active: boolean;
    imageUrl?: string;
    prerequisite?: string;
    categories?: Category[];
};

function transformServiceData(serviceData: ServiceResponse): Service {
    const categories: Category[] =
        serviceData.categoryServices?.map((cs) => ({
            id: cs.category.id,
            name: cs.category.title,
            color: '#6B7280',
        })) || [];

    return {
        id: serviceData.id,
        title: serviceData.title,
        description: serviceData.description,
        value: Number(serviceData.value || 0),
        duration: serviceData.duration,
        modality: serviceData.modality,
        active: serviceData.active,
        imageUrl: serviceData.imageUrl,
        prerequisite: serviceData.prerequisite,
        categories,
    };
}

export function useServices() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const isPatient = user?.role === 'PATIENT';

    const result = useQuery({
        queryKey: ['services', user?.role || 'anonymous'],
        queryFn: async () => {
            let transformedServices: Service[] = [];

            if (isAdmin) {
                const response = await api.get('/services');
                transformedServices = response.data.map(transformServiceData);
            } else if (isPatient) {
                const response = await api.get('/services/active');
                const activeServices = response.data.map(transformServiceData);

                const servicesWithNurses = await Promise.all(
                    activeServices.map(async (service: Service) => {
                        try {
                            const nursesResponse = await api.get(`/services/${service.id}/nurses`);
                            return nursesResponse.data?.length > 0 ? service : null;
                        } catch (error) {
                            console.warn(
                                `Erro ao buscar enfermeiras para serviço ${service.id}:`,
                                error
                            );
                            return null;
                        }
                    })
                );

                transformedServices = servicesWithNurses.filter((service) => service !== null);
            } else {
                const response = await api.get('/services/active');
                transformedServices = response.data.map(transformServiceData);
            }

            return transformedServices;
        },
        enabled: true,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
    });

    return {
        services: result.data || [],
        loading: result.isLoading,
        error: result.error?.message || null,
        refetch: result.refetch,

        data: result.data,
        isLoading: result.isLoading,
        isFetching: result.isFetching,
        isError: result.isError,

        fetchActiveServices: result.refetch,
    };
}

export function useActiveServices() {
    return useQuery({
        queryKey: ['services', 'active'],
        queryFn: async () => {
            const response = await api.get('/services/active');
            return response.data.map(transformServiceData);
        },
        staleTime: 10 * 60 * 1000,
        gcTime: 15 * 60 * 1000,
    });
}

export function useInvalidateServices() {
    const queryClient = useQueryClient();

    return () => {
        queryClient.invalidateQueries({ queryKey: ['services'] });
    };
}
