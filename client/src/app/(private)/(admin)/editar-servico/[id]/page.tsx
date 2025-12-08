'use client';

import FormService from '@/components/formService';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Service {
    id: string;
    title: string;
    description: string;
    prerequisite?: string;
    value: number;
    duration: number;
    modality: 'PRESENCIAL' | 'ONLINE' | 'HIBRIDO';
    imageUrl?: string;
    categories?: Array<{
        id: string;
        title: string;
    }>;
}

export default function EditarServicoPage() {
    const [service, setService] = useState<Service | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const params = useParams();
    const serviceId = params?.id as string;

    useEffect(() => {
        const fetchService = async () => {
            if (!serviceId) {
                toast.error('ID do serviço não encontrado');
                setIsLoading(false);
                return;
            }

            try {
                const response = await api.get(`/services/${serviceId}`);

                // Buscar também as categorias associadas ao serviço
                const categoriesResponse = await api.get(`/services/${serviceId}/categories`);

                setService({
                    ...response.data,
                    categories: categoriesResponse.data,
                });
            } catch (error: unknown) {
                console.error('Erro ao buscar serviço:', error);
                const err = asAxiosError(error)
                
                if (err.response?.status === 404) {
                    toast.error('Serviço não encontrado');
                } else {
                    toast.error('Erro ao carregar dados do serviço');
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchService();
    }, [serviceId]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"></div>
                        <p className="text-gray-600">Carregando dados do serviço...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!service) {
        return (
            <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">
                            Serviço não encontrado
                        </h2>
                        <p className="text-gray-600">
                            O serviço solicitado não foi encontrado ou não existe.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return <FormService mode="edit" service={service} />;
}
