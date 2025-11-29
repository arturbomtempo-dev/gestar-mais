'use client';

import DeactivateServiceModal from '@/app/(public)/servicos/_components/DeactivateServiceModal';
import ServiceModal from '@/app/(public)/servicos/_components/serviceModal';
import SwitchActiveService from '@/app/(public)/servicos/_components/SwitchActiveService';
import DeleteModal from '@/components/deleteModal';
import { useAuth } from '@/hooks/use-auth';
import { useNavigation } from '@/hooks/use-navigation';
import { api } from '@/lib/axios';
import { formatDuration, formatModality } from '@/lib/service-utils';
import { truncateText } from '@/utils/truncateText';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { FiClock, FiEdit } from 'react-icons/fi';
import { GoPeople } from 'react-icons/go';
import { HiMiniComputerDesktop } from 'react-icons/hi2';
import { MdOutlineHomeWork } from 'react-icons/md';
import { toast } from 'sonner';
import NurseAssociationButton from '../NurseAssociationButton';

type Category = {
    id: string;
    name: string;
    color: string;
};

type Service = {
    id: string;
    title: string;
    description: string;
    value: number;
    duration: number;
    modality: 'PRESENCIAL' | 'ONLINE' | 'HIBRIDO';
    active: boolean;
    imageUrl?: string;
    prerequisite?: string;
    categories?: Category[];
};

interface ServiceCardProps {
    service: Service;
    onUpdate?: () => void;
}

export default function ServiceCard({ service, onUpdate }: ServiceCardProps) {
    const { user } = useAuth();

    const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

    const { startNavigation } = useNavigation();
    const router = useRouter();

    const handleNavigation = (e: React.MouseEvent, href: string) => {
        e.preventDefault();
        startNavigation();
        router.push(href);
    };

    const isAdmin = user?.role === 'ADMIN';

    // Mostrar apenas as 3 primeiras categorias
    const displayedCategories = service.categories?.slice(0, 3) || [];
    const hasMoreCategories = (service.categories?.length || 0) > 3;

    const handleToggleActive = async (newActiveState: boolean) => {
        if (!newActiveState) {
            // Se está desativando, mostrar modal de confirmação
            setIsDeactivateModalOpen(true);
        } else {
            // Se está ativando, fazer diretamente
            await updateServiceStatus(true);
        }
    };

    const handleConfirmDeactivate = async () => {
        await updateServiceStatus(false);
        setIsDeactivateModalOpen(false);
    };

    const updateServiceStatus = async (activeStatus: boolean) => {
        setIsUpdatingStatus(true);
        try {
            await api.patch(`/services/${service.id}`, {
                active: activeStatus,
            });

            toast.success(
                activeStatus ? 'Serviço ativado com sucesso!' : 'Serviço desativado com sucesso!'
            );

            onUpdate?.();
        } catch (error: any) {
            console.error('Erro ao atualizar status do serviço:', error);
            toast.error(
                error.response?.data?.message ||
                    'Erro ao atualizar status do serviço. Tente novamente.'
            );
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const getModalityIcon = (modality: string) => {
        switch (modality) {
            case 'PRESENCIAL':
                return <GoPeople className="h-4 w-4" />;
            case 'ONLINE':
                return <HiMiniComputerDesktop className="h-4 w-4" />;
            case 'HIBRIDO':
                return <MdOutlineHomeWork className="h-4 w-4" />;
            default:
                return <HiMiniComputerDesktop className="h-4 w-4" />;
        }
    };

    const getModalityColor = (modality: string) => {
        switch (modality) {
            case 'PRESENCIAL':
                return 'bg-blue-100 text-blue-800';
            case 'ONLINE':
                return 'bg-purple-100 text-purple-800';
            case 'HIBRIDO':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <>
            <div
                className="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 ease-in-out hover:scale-101  hover:shadow-2xl"
                onClick={() => setIsServiceModalOpen(true)}
            >
                {/* Imagem do serviço */}
                <div className="relative h-48 w-full">
                    {service.imageUrl ? (
                        <Image
                            src={service.imageUrl}
                            alt={service.title}
                            fill
                            className="object-cover"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-200 to-purple-300">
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

                {/* Conteúdo do card */}
                <div className="p-4">
                    {/* Título e botões de ação */}
                    <div className="mb-2 flex items-start justify-between">
                        <h3 className="mr-2 flex-1 text-lg font-semibold text-gray-900">
                            <span className="hidden sm:hidden md:inline">
                                {truncateText(service.title, isAdmin ? 25 : 30)}
                            </span>
                            <span className="inline md:hidden">
                                {truncateText(service.title, isAdmin ? 15 : 25)}
                            </span>
                        </h3>

                        {/* Botões de ação para admin */}
                        {isAdmin && (
                            <div className="flex flex-shrink-0 gap-2">
                                <Link
                                    href={`/editar-servico/${service.id}`}
                                    className="rounded-lg p-1.5 transition-colors hover:bg-gray-100"
                                    title="Editar serviço"
                                    onClick={(e) =>
                                        handleNavigation(e, `/editar-servico/${service.id}`)
                                    }
                                >
                                    <FiEdit className="h-4 w-4 text-primary-dark" />
                                </Link>
                                <div onClick={(e) => e.stopPropagation()}>
                                    <DeleteModal
                                        type="service"
                                        triggerVariant="icon"
                                        onSuccess={onUpdate}
                                        item={{
                                            id: service.id,
                                            name: service.title,
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Categorias */}
                    <div className="mb-5 flex flex-wrap gap-1">
                        {displayedCategories.map((category) => (
                            <span
                                key={category.id}
                                className="rounded-full bg-[#E7DCF5] px-2 py-1 text-xs font-medium text-primary-dark"
                            >
                                {category.name}
                            </span>
                        ))}
                        {hasMoreCategories && (
                            <span className="rounded-full bg-[#E7DCF5] px-2 py-1 text-xs font-medium text-primary-dark">
                                +{(service.categories?.length || 0) - 3}
                            </span>
                        )}
                    </div>

                    {/* Informações do serviço - linha única */}
                    <div className="flex items-center justify-between">
                        {/* Duração */}
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                            <FiClock className="h-4 w-4" />
                            <span>{formatDuration(service.duration)}</span>
                        </div>

                        {/* Toggle switch e modalidade próximos */}
                        <div className="flex items-center gap-3">
                            {/* Botão de associação da enfermeira */}
                            {user?.role === 'NURSE' && (
                                <div onClick={(e) => e.stopPropagation()}>
                                    <NurseAssociationButton
                                        serviceId={service.id}
                                        serviceName={service.title}
                                        onAssociationChange={() => {
                                            // Atualizar estado ou fazer algo quando a associação mudar
                                        }}
                                    />
                                </div>
                            )}

                            {/* Toggle switch para admin */}
                            {isAdmin && (
                                <div onClick={(e) => e.stopPropagation()}>
                                    <SwitchActiveService
                                        isActive={service.active}
                                        onToggle={handleToggleActive}
                                        disabled={isUpdatingStatus}
                                    />
                                </div>
                            )}

                            {/* Modalidade */}
                            <div className="flex items-center gap-1 text-[var(--primary-dark-color)]">
                                {getModalityIcon(service.modality)}
                                <span
                                    className={`rounded-full bg-[#E7DCF5] px-2 py-1 text-xs font-medium text-[var(--primary-dark-color)]`}
                                >
                                    {formatModality(service.modality)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de desativação */}
            <DeactivateServiceModal
                isOpen={isDeactivateModalOpen}
                onClose={() => setIsDeactivateModalOpen(false)}
                onConfirm={handleConfirmDeactivate}
                serviceName={service.title}
                isLoading={isUpdatingStatus}
            />

            {/* Modal de detalhes do serviço */}
            <ServiceModal
                isOpen={isServiceModalOpen}
                onClose={() => setIsServiceModalOpen(false)}
                serviceId={service.id}
            />
        </>
    );
}
