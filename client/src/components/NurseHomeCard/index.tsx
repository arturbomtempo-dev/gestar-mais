import NurseProfile from '@/app/(public)/profissionais/_components/NurseProfile';
import ServiceModal from '@/app/(public)/servicos/_components/serviceModal';
import { UserData } from '@/hooks/use-user-data';
import { formatPhone } from '@/utils/formatData';
import { getUserInitials } from '@/utils/getUserInitials';
import { Eye, Mail, Phone } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Button } from '../calendar_components/ui/button';
import Link from 'next/link';
import RatingStars from '../RatingStars';
import { getRatingStats } from '@/utils/getAverageValue';
import { useRating } from '@/hooks/use-rating';

interface NurseHomeCardProps {
    nurse: UserData;
}

export function NurseHomeCard({ nurse }: NurseHomeCardProps) {
    const services = nurse.services || [];
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

    const { data: ratings = [], isLoading: loadingRatings, error } = useRating(nurse.id);
    const { average: media, percentage: percent } = getRatingStats(ratings);

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 ease-in-out hover:scale-101 hover:shadow-2xl flex flex-col h-full">
                {/* Header - sempre layout vertical para home */}
                <div className="px-6 pt-6 flex flex-col items-center">
                    <div className="relative mb-3 h-20 w-20 lg:h-24 lg:w-24 overflow-hidden rounded-full bg-primary-light flex-shrink-0">
                        {nurse.imageUrl ? (
                            <Image
                                src={nurse.imageUrl}
                                alt={nurse.name}
                                fill
                                className="object-cover rounded-full"
                            />
                        ) : (
                            <div
                                className="flex h-full w-full items-center justify-center text-white font-bold text-4xl rounded-full"
                                style={{ backgroundColor: '#C084FC' }}
                            >
                                {getUserInitials(nurse.name)}
                            </div>
                        )}
                    </div>
                    <div className="text-center">
                        <p className="font-bold text-base">{nurse.name}</p>
                        <p className="text-muted-foreground text-xs">{nurse.coren}</p>
                        {ratings.length !== 0 ? (
                            <div className='flex flex-col mt-1 text-muted-foreground text-sm' >
                                <p className='font-medium text-md'>Avaliação</p>
                                <div className='flex gap-2 text-center items-center'>
                                    <div className='flex gap-1'>
                                        <RatingStars score={media} size={16} />
                                    </div>
                                    <p>({percent}%)</p>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>

                <div className="flex-1 px-6 py-2 text-center">
                    {services.length === 0 ? (
                        <div className="text-sm font-medium text-muted-foreground">Sem serviços ofertados.</div>
                    ) : (
                        <div className="flex flex-row gap-4 text-sm justify-center font-medium text-muted-foreground">
                            Serviços ofertados:
                        </div>
                    )}
                    <div className="pt-1 flex flex-row gap-4 justify-center flex-wrap">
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


                {/* <div className="px-6 pt-4">
                    <div className="mb-2 flex items-start justify-center">
                        <div className="flex flex-col text-muted-foreground gap-3 text-sm items-center">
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
 */}
                <div className='mx-auto pt-2 pb-4'>
                    <Button className="hover:bg-hover cursor-pointer ">
                        <Link href={`/profissionais/${nurse.id}`}>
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
