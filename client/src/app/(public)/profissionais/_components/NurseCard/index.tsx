import ServiceModal from '@/app/(public)/servicos/_components/serviceModal';
import { UserData, useApproveNurse, useRejectNurse } from '@/hooks/use-user-data';
import { formatPhone } from '@/utils/formatData';
import { getRatingStats } from '@/utils/getAverageValue';
import { getUserInitials } from '@/utils/getUserInitials';
import { Ban, CheckCircle, Clock, Eye, Mail, Phone, XCircle } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { toast } from 'sonner';
import NurseStatusToggle from '../NurseStatusToggle';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRating } from '@/hooks/use-rating';
import RatingStars from '@/components/RatingStars';

type NurseCardProp = {
    nurse: UserData;
    isAdminView?: boolean;
};

const getStatusConfig = (status?: string) => {
    switch (status) {
        case 'APPROVED':
            return {
                label: 'Aprovada',
                color: 'bg-green-100 text-green-800 border-green-200',
                icon: CheckCircle,
            };
        case 'REJECTED':
            return {
                label: 'Rejeitada',
                color: 'bg-red-100 text-red-800 border-red-200',
                icon: XCircle,
            };
        case 'PENDING':
            return {
                label: 'Pendente',
                color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                icon: Clock,
            };
        case 'DEACTIVATED':
            return {
                label: 'Desassociada',
                color: 'bg-gray-100 text-gray-800 border-gray-400',
                icon: Ban,
            };
        default:
            return {
                label: 'Desconhecido',
                color: 'bg-gray-100 text-gray-800 border-gray-200',
                icon: Clock,
            };
    }
};

export function NurseCard({ nurse, isAdminView = false }: NurseCardProp) {
    const services = nurse.services || [];
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

    const approveNurse = useApproveNurse();
    const rejectNurse = useRejectNurse();

    const statusConfig = getStatusConfig(nurse.status);
    const StatusIcon = statusConfig.icon;

    const { data: ratings = [] } = useRating(nurse.id);

    const { average: media, percentage: percent } = getRatingStats(ratings);

    const handleApprove = async () => {
        try {
            await approveNurse.mutateAsync(nurse.id);
            toast.success(`${nurse.name} foi aprovada com sucesso!`);
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || 'Erro ao aprovar enfermeira');
        }
    };

    const handleReject = async () => {
        try {
            await rejectNurse.mutateAsync(nurse.id);
            toast.success(`${nurse.name} foi rejeitada.`);
        } catch (error) {
            const err = error as { response?: { data?: { message?: string } } };
            toast.error(err.response?.data?.message || 'Erro ao rejeitar enfermeira');
        }
    };

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 ease-in-out hover:scale-101 hover:shadow-2xl flex flex-col h-full">
                <div className="px-6 pt-6 flex flex-col sm:flex-row items-center sm:items-start">
                    <div className="relative mb-4 sm:mb-0 h-24 w-24 overflow-hidden rounded-full bg-primary-light lg:h-28 lg:w-28 xl:h-28 xl:w-28 flex-shrink-0">
                        {nurse.imageUrl ? (
                            <Image
                                src={nurse.imageUrl}
                                alt={nurse.name}
                                fill
                                className="object-cover rounded-full"
                            />
                        ) : (
                            <div
                                className="flex h-full w-full items-center justify-center text-white font-bold text-6xl rounded-full"
                                style={{ backgroundColor: '#C084FC' }}
                            >
                                {getUserInitials(nurse.name)}
                            </div>
                        )}
                    </div>
                    <div className="px-0 sm:px-4 mt-0 sm:mt-4 text-center sm:text-left w-full">
                        <p className="font-bold text-sm sm:text-xl">{nurse.name}</p>
                        <p className="text-muted-foreground text-xs sm:text-md">{nurse.coren}</p>
                        {ratings.length !== 0 ? (
                            <div className="flex flex-col mt-1">
                                <p>Avaliação:</p>
                                <div className="flex gap-2 text-center items-center">
                                    <div className="flex gap-1">
                                        <RatingStars score={media} size={16} />
                                    </div>
                                    <p>({percent}/100)</p>
                                </div>
                            </div>
                        ) : null}
                        {isAdminView && (
                            <div className="mt-2 flex justify-center sm:justify-start">
                                <span
                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.color}`}
                                >
                                    <StatusIcon size={14} />
                                    {statusConfig.label}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {!isAdminView && (
                    <>
                        <div className="flex-1 px-6 pt-4 text-center sm:text-left">
                            {services.length === 0 ? (
                                <div className="text-sm">Nenhum serviço ofertado.</div>
                            ) : (
                                <div className="flex flex-row gap-4 text-sm justify-center sm:justify-start">
                                    Serviços ofertados:
                                </div>
                            )}
                            <div className="pt-1 flex flex-row gap-4 justify-center sm:justify-start flex-wrap">
                                {services.length > 0 && (
                                    <>
                                        {services.slice(0, 3).map((service) => (
                                            <button
                                                key={service.id}
                                                onClick={() => {
                                                    setSelectedServiceId(service.id);
                                                    setIsServiceModalOpen(true);
                                                }}
                                                className="rounded-full bg-[#E7DCF5] px-2 py-1 text-sm font-medium text-primary-dark truncate hover:bg-[#D8BFED] transition-colors cursor-pointer"
                                            >
                                                {service.title}
                                            </button>
                                        ))}
                                        {services.length > 3 && (
                                            <div className="text-xs text-gray-500">
                                                +{services.length - 3}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="px-6 py-4">
                            <div className="mb-2 flex items-start justify-center sm:justify-between">
                                <div className="flex flex-col text-muted-foreground gap-2 text-sm items-center sm:items-start">
                                    <span className="flex gap-2 items-center">
                                        <Mail size={20} />
                                        {nurse.email}
                                    </span>
                                    <span className="flex gap-2 items-center">
                                        <Phone size={20} />
                                        {formatPhone(nurse.phone)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {isAdminView && (
                    <div className="px-6 py-4">
                        <div className="flex justify-center">
                            <NurseStatusToggle
                                nurseName={nurse.name}
                                status={
                                    nurse.status as
                                        | 'APPROVED'
                                        | 'PENDING'
                                        | 'REJECTED'
                                        | 'DEACTIVATED'
                                }
                                onApprove={handleApprove}
                                onReject={handleReject}
                                isLoading={approveNurse.isPending || rejectNurse.isPending}
                                isDeactivated={nurse.status === 'DEACTIVATED'}
                            />
                        </div>
                    </div>
                )}
                <div className="px-6 mb-4">
                    <Button className="hover:bg-hover cursor-pointer w-full">
                        <Link
                            href={`/profissionais/${nurse.id}`}
                            className="w-full px-4 py-2 flex justify-center items-center"
                        >
                            <span className="inline-flex items-center gap-2">
                                <span className="truncate">Ver Detalhes</span>
                                <span className="hidden sm:inline-block">
                                    <Eye className="h-4 w-4" />
                                </span>
                            </span>
                        </Link>
                    </Button>
                </div>
            </div>

            {/* Modal do Serviço */}
            {selectedServiceId && (
                <ServiceModal
                    isOpen={isServiceModalOpen}
                    onClose={() => {
                        setIsServiceModalOpen(false);
                        setSelectedServiceId(null);
                    }}
                    serviceId={selectedServiceId}
                />
            )}
        </>
    );
}
