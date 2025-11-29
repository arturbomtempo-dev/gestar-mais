import ServiceModal from '@/app/(public)/servicos/_components/serviceModal';
import { SelecionarHorarios } from '@/components/selecionarHorarios';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { UserData } from '@/hooks/use-user-data';
import { formatCEP, formatPhone } from '@/utils/formatData';
import { getUserInitials } from '@/utils/getUserInitials';
import { Eye } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

type NurseProfileModal = {
    nurse: UserData;
};

export function NurseProfileModal({ nurse }: NurseProfileModal) {
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button className="hover:bg-hover cursor-pointer">
                    <span className="inline-flex items-center gap-2">
                        <span className="truncate">Ver Detalhes</span>
                        <span className="hidden sm:inline-block">
                            <Eye className="h-4 w-4" />
                        </span>
                    </span>
                </Button>
            </DialogTrigger>
            <DialogContent className="[&>button]:hover:bg-primary [&>button]:hover:text-white [&>button]:transition [&>button]:ease-in-out [&>button]:duration [&>button]:rounded-md [&>button]:p-2 [&>button]:cursor-pointer mx-auto  max-h-[85vh] overflow-y-auto max-w-[95vw] sm:max-w-[600px] md:max-w-[740px] lg:max-w-5xl p-4 sm:p-6 md:p-8 lg:px-12">
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 items-stretch">
                    <aside className="w-full sm:w-80 border rounded-md p-4 sm:p-6 bg-white shadow-sm flex flex-col">
                        <div className="flex-1 flex flex-col items-center">
                            <div className="relative mb-3 sm:mb-4 h-20 w-20 sm:h-24 sm:w-24 overflow-hidden rounded-full bg-primary-light lg:h-28 lg:w-28">
                                {nurse.imageUrl ? (
                                    <Image
                                        src={nurse.imageUrl}
                                        alt={nurse.name}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div
                                        className="flex h-full w-full items-center justify-center text-white font-bold text-2xl sm:text-4xl"
                                        style={{ backgroundColor: '#C084FC' }}
                                    >
                                        {getUserInitials(nurse.name)}
                                    </div>
                                )}
                            </div>
                            <div className="text-center w-full">
                                <DialogTitle className="text-xl sm:text-2xl font-semibold">
                                    {nurse.name}
                                </DialogTitle>
                                <div className="text-muted-foreground text-sm sm:text-sm mt-1">
                                    {nurse.coren}
                                </div>
                            </div>

                            <div className="w-full mt-3 sm:mt-4 text-sm sm:text-sm text-muted-foreground space-y-1 flex flex-col items-center">
                                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-center">
                                    <span className="font-medium text-sm sm:text-sm text-muted-foreground">
                                        Email:
                                    </span>
                                    <span className="truncate text-center text-sm sm:text-sm max-w-full">
                                        {nurse.email}
                                    </span>
                                </div>
                                <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 text-center">
                                    <span className="font-medium text-sm sm:text-sm text-muted-foreground">
                                        Telefone:
                                    </span>
                                    <span className="truncate text-center text-sm sm:text-sm">
                                        {formatPhone(nurse.phone)}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 sm:mt-auto mx-auto">
                                <SelecionarHorarios
                                    viewMode={true}
                                    selectedNurseId={nurse.id}
                                    nurseName={nurse.name}
                                />
                            </div>
                        </div>
                    </aside>

                    <section className="flex-1 py-2 sm:py-4 sm:pr-6">
                        <div className="mb-4 sm:mb-6">
                            <h3 className="text-base sm:text-base font-semibold mb-2">Bio:</h3>
                            <p className="text-sm sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                {nurse.bio || 'Enfermeira Obstetra'}
                            </p>
                        </div>

                        <div className="mb-4 sm:mb-6">
                            <h4 className="text-base sm:text-base font-semibold mb-2">
                                Serviços associados:
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {nurse.services && nurse.services.length > 0 ? (
                                    nurse.services.map((service) => (
                                        <button
                                            key={service.id}
                                            onClick={() => {
                                                setSelectedServiceId(service.id);
                                                setIsServiceModalOpen(true);
                                            }}
                                            className="inline-block rounded-full bg-[#E7DCF5] px-2 sm:px-3 py-1 text-sm sm:text-sm font-medium text-primary-dark max-w-[180px] sm:max-w-[220px] truncate hover:bg-[#D8BFED] transition-colors cursor-pointer"
                                            title={service.title}
                                        >
                                            {service.title}
                                        </button>
                                    ))
                                ) : (
                                    <div className="text-sm sm:text-sm text-muted-foreground">
                                        Enfermeira não está associada a nenhum serviço
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mb-4 sm:mb-6">
                            <h4 className="text-base sm:text-base font-semibold mb-2">Endereço:</h4>
                            <div className="text-sm sm:text-sm text-muted-foreground space-y-1">
                                <div>Bairro: {nurse.neighborhood}</div>
                                <div>Cidade: {nurse.city}</div>
                                <div>CEP: {formatCEP(nurse.cep)}</div>
                                <div>Numero: {nurse.number}</div>
                                <div>Complemento: {nurse.complement || '—'}</div>
                                <div>Logradouro: {nurse.street}</div>
                            </div>
                        </div>
                    </section>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button className="cursor-pointer">Fechar</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>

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
        </Dialog>
    );
}
