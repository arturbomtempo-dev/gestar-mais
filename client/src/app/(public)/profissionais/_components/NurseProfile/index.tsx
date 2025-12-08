'use client';

import ServiceModal from '@/app/(public)/servicos/_components/serviceModal';
import RatingStars from '@/components/RatingStars';
import { SelecionarHorarios } from '@/components/selecionarHorarios';
import { useRating } from '@/hooks/use-rating';
import { UserData } from '@/hooks/use-user-data';
import { formatCEP, formatPhone } from '@/utils/formatData';
import { getRatingStats } from '@/utils/getAverageValue';
import { getUserInitials } from '@/utils/getUserInitials';
import Image from 'next/image';
import { useState } from 'react';

type NurseProfileProps = {
    nurse: UserData;
};

export default function NurseProfile({ nurse }: NurseProfileProps) {
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

    const { data: ratings = [] } = useRating(nurse.id);

    const { average: media, percentage: percent } = getRatingStats(ratings);

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12 pt-2">
            <div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start">
                <aside className="w-full md:w-80 xl:w-96 border rounded-md p-6 bg-white shadow-sm flex flex-col md:sticky">
                    <div className="flex-1 flex flex-col items-center mx-auto ">
                        <div className="relative mb-3 sm:mb-4 h-28 w-28 sm:h-32 sm:w-32 lg:h-40 lg:w-40 overflow-hidden rounded-full bg-primary-light">
                            {nurse.imageUrl ? (
                                <Image
                                    src={nurse.imageUrl}
                                    alt={nurse.name}
                                    fill
                                    className="object-cover"
                                />
                            ) : (
                                <div
                                    className="flex h-full w-full items-center justify-center text-white font-bold text-3xl sm:text-4xl lg:text-5xl"
                                    style={{ backgroundColor: '#C084FC' }}
                                >
                                    {getUserInitials(nurse.name)}
                                </div>
                            )}
                        </div>
                        <div className="text-center w-full">
                            <h2 className="text-2xl md:text-3xl font-semibold leading-tight">
                                {nurse.name}
                            </h2>
                            <div className="text-muted-foreground text-sm mt-1">{nurse.coren}</div>
                        </div>

                        <div className="w-full mt-2 text-sm text-muted-foreground space-y-3 text-center">
                            <div>
                                <div className="font-medium">Email</div>
                                <div className="truncate max-w-full">{nurse.email}</div>
                            </div>
                            <div>
                                <div className="font-medium">Telefone</div>
                                <div className="truncate">{formatPhone(nurse.phone)}</div>
                            </div>
                            {ratings.length !== 0 ? (
                                <div className="flex flex-col mt-2 items-center">
                                    <p className="font-medium text-muted-foreground text-sm">
                                        Avaliação
                                    </p>
                                    <div className="flex gap-2 text-center items-center">
                                        <div className="flex gap-1">
                                            <RatingStars score={media} size={16} />
                                        </div>
                                        <p>({percent}%)</p>
                                    </div>
                                </div>
                            ) : null}
                        </div>

                        <div className="mt-4 mx-auto">
                            <SelecionarHorarios
                                viewMode={true}
                                selectedNurseId={nurse.id}
                                nurseName={nurse.name}
                            />
                        </div>
                    </div>
                </aside>

                <section className="flex-1">
                    <div className="mb-6">
                        <h3 className="text-lg md:text-xl font-semibold mb-3">Bio</h3>
                        <p className="text-sm md:text-base text-muted-foreground leading-relaxed whitespace-pre-wrap">
                            {nurse.bio || 'Enfermeira Obstetra'}
                        </p>
                    </div>

                    <div className="mb-6">
                        <h4 className="text-lg font-semibold mb-3">Serviços associados</h4>
                        <div className="flex flex-wrap gap-3">
                            {nurse.services && nurse.services.length > 0 ? (
                                nurse.services.map((service) => (
                                    <button
                                        key={service.id}
                                        onClick={() => {
                                            setSelectedServiceId(service.id);
                                            setIsServiceModalOpen(true);
                                        }}
                                        className="inline-block rounded-full bg-[#E7DCF5] px-3 sm:px-4 py-2 text-sm sm:text-sm font-medium text-primary-dark max-w-[240px] truncate hover:bg-[#D8BFED] transition-colors cursor-pointer"
                                        title={service.title}
                                    >
                                        {service.title}
                                    </button>
                                ))
                            ) : (
                                <div className="text-sm text-muted-foreground">
                                    Enfermeira não está associada a nenhum serviço
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="mb-6">
                        <h4 className="text-lg font-semibold mb-3">Endereço</h4>
                        <div className="text-sm md:text-base text-muted-foreground space-y-1">
                            <div>Bairro: {nurse.neighborhood}</div>
                            <div>Cidade: {nurse.city}</div>
                            <div>CEP: {formatCEP(nurse.cep)}</div>
                            <div>Número: {nurse.number}</div>
                            <div>Complemento: {nurse.complement || '—'}</div>
                            <div>Logradouro: {nurse.street}</div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Service modal remains as a child controlled modal when a service is selected */}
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
        </div>
    );
}
