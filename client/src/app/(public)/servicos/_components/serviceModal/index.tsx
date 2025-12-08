'use client';

import ScheduleServiceButton from '@/components/ScheduleServiceButton';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { formatDuration, formatModality } from '@/lib/service-utils';
import { Clock, Monitor, Users, X } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { MdOutlineHomeWork } from 'react-icons/md';
import { toast } from 'sonner';
import NurseCarousel from '../NurseCarousel';

type Category = {
    id: string;
    title: string;
};

type Nurse = {
    id: string;
    name: string;
    imageUrl?: string;
    coren?: string;
    email: string;
};

type ServiceDetails = {
    id: string;
    title: string;
    description: string;
    value: number;
    duration: number;
    modality: 'PRESENCIAL' | 'ONLINE' | 'HIBRIDO';
    active: boolean;
    imageUrl?: string;
    prerequisite?: string;
};

interface ServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    serviceId: string;
}

export default function ServiceModal({ isOpen, onClose, serviceId }: ServiceModalProps) {
    const { user } = useAuth();
    const [service, setService] = useState<ServiceDetails | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [nurses, setNurses] = useState<Nurse[]>([]);
    const [loading, setLoading] = useState(false);

    const isPatient = user?.role === 'PATIENT';

    const getModalityIcon = (modality: string) => {
        switch (modality) {
            case 'PRESENCIAL':
                return <Users className="h-4 w-4 text-primary" />;
            case 'ONLINE':
                return <Monitor className="h-4 w-4 text-primary" />;
            case 'HIBRIDO':
                return <MdOutlineHomeWork className="h-4 w-4 text-primary" />;
            default:
                return <Monitor className="h-4 w-4 text-primary" />;
        }
    };

    const fetchServiceDetails = useCallback(async () => {
        setLoading(true);
        try {
            // Buscar dados do serviço
            const [serviceResponse, categoriesResponse, nursesResponse] = await Promise.all([
                api.get(`/services/${serviceId}`),
                api.get(`/services/${serviceId}/categories`),
                api.get(`/services/${serviceId}/nurses`),
            ]);

            setService(serviceResponse.data);
            setCategories(categoriesResponse.data);
            setNurses(nursesResponse.data);
        } catch (error) {
            console.error('Erro ao buscar detalhes do serviço:', error);
            toast.error('Erro ao carregar informações do serviço');
        } finally {
            setLoading(false);
        }
    }, [serviceId]);

    useEffect(() => {
        if (isOpen && serviceId) {
            fetchServiceDetails();
        }
    }, [isOpen, serviceId, fetchServiceDetails]);

    const handleClose = () => {
        onClose();
        // Reset state quando fechar
        setTimeout(() => {
            setService(null);
            setCategories([]);
            setNurses([]);
        }, 300);
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) {
                    handleClose();
                }
            }}
        >
            <DialogContent
                showCloseButton={false}
                className="max-h-[85vh] overflow-y-auto overflow-x-hidden sm:max-w-[800px] w-[95vw] sm:w-full"
            >
                <DialogHeader>
                    <DialogTitle className="max-w-2xl whitespace-normal break-words leading-snug">
                        {loading ? 'Carregando...' : service?.title || 'Detalhes do Serviço'}
                    </DialogTitle>
                    <DialogDescription>
                        {loading
                            ? 'Carregando informações do serviço...'
                            : 'Veja todas as informações sobre este serviço'}
                    </DialogDescription>
                </DialogHeader>

                {loading ? (
                    <div className="p-8 text-center">
                        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
                        <p className="text-gray-600">Carregando informações do serviço...</p>
                    </div>
                ) : service ? (
                    <div className="space-y-6 w-full min-w-0">
                        {/* Categorias */}
                        {categories.length > 0 && (
                            <div>
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((category) => (
                                        <span
                                            key={category.id}
                                            className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary"
                                        >
                                            {category.title}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Imagem do serviço */}
                        <div className="h-48 w-full overflow-hidden rounded-lg bg-gradient-to-br from-purple-200 to-purple-300 min-w-0">
                            {service.imageUrl ? (
                                <Image
                                    src={service.imageUrl}
                                    alt={service.title}
                                    width={800}
                                    height={192}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                    <Image
                                        src="/GestarMaisLogo.png"
                                        alt="Logo Gestar+"
                                        width={200}
                                        height={200}
                                        className="object-contain"
                                    />
                                </div>
                            )}
                        </div>

                        {/* Descrição */}
                        <div>
                            <h3 className="mb-2 text-lg font-semibold text-gray-900">Descrição</h3>
                            <p className="leading-relaxed max-w-3xl whitespace-normal break-words text-gray-600">
                                {service.description}
                            </p>
                        </div>

                        {/* Informações do serviço */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 w-full min-w-0">
                            {/* Valor */}
                            <div>
                                <h4 className="mb-1 text-sm font-medium text-gray-900">Valor</h4>
                                <p className="text-2xl font-bold text-primary">
                                    R$ {Number(service.value || 0).toFixed(2)}
                                </p>
                            </div>

                            {/* Duração */}
                            <div>
                                <h4 className="mb-1 text-sm font-medium text-gray-900">Duração</h4>
                                <div className="flex items-center gap-2 text-gray-600">
                                    <Clock className="h-4 w-4" />
                                    <span>{formatDuration(service.duration)}</span>
                                </div>
                            </div>

                            {/* Modalidade */}
                            <div>
                                <h4 className="mb-1 text-sm font-medium text-gray-900">
                                    Modalidade
                                </h4>
                                <div className="flex items-center gap-2 text-gray-600">
                                    {getModalityIcon(service.modality)}
                                    <span>{formatModality(service.modality)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Pré-requisitos */}
                        {service.prerequisite && (
                            <div>
                                <h3 className="mb-2 text-lg font-semibold text-gray-900">
                                    Pré-requisitos
                                </h3>
                                <p className="leading-relaxed text-gray-600">
                                    {service.prerequisite}
                                </p>
                            </div>
                        )}

                        {nurses.length > 0 && (
                            <h3 className="mb-4 text-lg font-semibold text-gray-900">
                                Enfermeiras Especialistas
                            </h3>
                        )}
                        <div className="w-full overflow-visible relative">
                            {' '}
                            {/* Mudei de overflow-hidden para overflow-visible */}
                            <NurseCarousel nurses={nurses} />
                        </div>

                        {/* Botão de agendar (só para pacientes) */}
                        {isPatient && nurses.length > 0 && (
                            <div className="border-t border-gray-200 pt-4">
                                <ScheduleServiceButton
                                    serviceId={service.id}
                                    serviceName={service.title}
                                />
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="p-8 text-center">
                        <p className="text-gray-600">Erro ao carregar informações do serviço</p>
                    </div>
                )}
                <DialogClose asChild>
                    <Button
                        className="cursor-pointer hover:text-white absolute right-4 top-4 rounded-sm group"
                        aria-label="Fechar"
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => handleClose()}
                    >
                        <X className="h-5 w-5 transition-colors " />
                    </Button>
                </DialogClose>
            </DialogContent>
        </Dialog>
    );
}
