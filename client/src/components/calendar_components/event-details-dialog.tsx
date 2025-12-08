'use client';

import { useAuth } from '@/hooks/use-auth';
import { useAppointments } from '@/hooks/useAppointments';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { differenceInHours, format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
    AlertCircle,
    Calendar,
    CircleDollarSign,
    Clock,
    Text,
    User,
    CalendarPlus,
    Star,
} from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useCalendar } from './calendar-context';
import { DeleteConfirmationDialog } from './delete-confirmation-dialog';
import { EditAppointmentDialog } from './edit-appointment-dialog';
import type { IEvent } from './interfaces';
import { Button } from './ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { ConfirmPaymentModal } from './confirmPayment/ConfirmPaymentModal';
import { RatingModal } from './rating/RatingModal';

interface IProps {
    event: IEvent;
    children: ReactNode;
}

interface FollowUpEligibility {
    canSchedule: boolean;
    reason?: string;
    daysRemaining?: number;
}

export function EventDetailsDialog({ event, children }: IProps) {
    const startDate = parseISO(event.startDate);
    const endDate = parseISO(event.endDate);
    const {} = useCalendar();
    const { cancelAppointment } = useAppointments();
    const { user } = useAuth();
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [cancellationReason, setCancellationReason] = useState<string | null>(null);
    const [canCancel, setCanCancel] = useState(true);
    const [canEdit, setCanEdit] = useState(false);

    const [appointmentDetail, setAppointmentDetail] = useState<{
        id?: string;
        isFollowUp?: boolean;
        nurseId?: string;
        patientId?: string;
        serviceId?: string;
        paymentConfirmed?: boolean;
        status?: string;
        originAppointment?: unknown;
    } | null>(null);
    const [currentEvent, setCurrentEvent] = useState<IEvent>(event);
    const [followUpEligibility, setFollowUpEligibility] = useState<FollowUpEligibility | null>(
        null
    );
    const [originAppointmentInfo, setOriginAppointmentInfo] = useState<{
        date?: string;
        startTime?: string;
        endTime?: string;
    } | null>(null);
    const [isRatingOpen, setIsRatingOpen] = useState(false);
    const [hasRating, setHasRating] = useState(false);

    const now = new Date();
    const nowInBrazil = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    const appointmentHasPassed = endDate < nowInBrazil;

    useEffect(() => {
        if (isOpen && event) {
            (async () => {
                try {
                    const response = await api.get(`/appointments/${event.id}`);
                    const appointment = response.data;
                    setAppointmentDetail(appointment);

                    setCurrentEvent((prev) => ({
                        ...prev,
                        paymentConfirmed: appointment.paymentConfirmed,
                        status: appointment.status,
                    }));

                    const status = appointment.status ?? event.status;
                    const appointmentStart = appointment.startDate ?? event.startDate;

                    const isNurseViewer = user?.role === 'NURSE' || user?.role === 'ENFERMEIRA';
                    const isAdmin = user?.role === 'ADMIN';

                    if (status === 'CANCELLED') {
                        setCanCancel(false);
                        setCanEdit(false);
                    } else if (isNurseViewer || isAdmin) {
                        setCanCancel(status !== 'COMPLETED');
                        setCanEdit(status !== 'CANCELLED' && status !== 'COMPLETED');
                    } else {
                        const appointmentDateTime = parseISO(appointmentStart);
                        const now = new Date();
                        const hoursUntilAppointment = differenceInHours(appointmentDateTime, now);
                        if (hoursUntilAppointment < 48) {
                            setCanCancel(false);
                            setCanEdit(false);
                        } else {
                            setCanCancel(true);
                            setCanEdit(status !== 'CONFIRMED' && status !== 'CANCELLED');
                        }
                    }

                    if (status === 'COMPLETED') {
                        try {
                            const eligibilityResponse = await api.get(
                                `/appointments/${event.id}/can-schedule-follow-up`
                            );
                            setFollowUpEligibility(eligibilityResponse.data);
                        } catch (eligErr) {
                            console.error('Erro ao buscar elegibilidade para retorno:', eligErr);
                        }
                    } else {
                        setFollowUpEligibility(null);
                    }

                    if (appointment.isFollowUp && appointment.originAppointment) {
                        setOriginAppointmentInfo(appointment.originAppointment);
                    } else {
                        setOriginAppointmentInfo(null);
                    }

                    // Verificar se já existe avaliação para esta consulta
                    if (status === 'COMPLETED' && user?.role === 'PATIENT') {
                        try {
                            await api.get(`/rating/appointment/${event.id}`);
                            setHasRating(true);
                        } catch (err: unknown) {
                            const error = err as { response?: { status?: number } };
                            if (error.response?.status === 404) {
                                setHasRating(false);
                            }
                        }
                    }
                } catch (err: unknown) {
                    console.error('Erro ao carregar detalhes da consulta:', err);
                }
            })();

            (async () => {
                try {
                    if (event.status === 'CANCELLED') {
                        const response = await api.get(`/appointments/${event.id}`);
                        if (response.data.cancellationReason) {
                            setCancellationReason(response.data.cancellationReason);
                        }
                    } else {
                        setCancellationReason(null);
                    }
                } catch (err) {
                    console.error('Erro ao carregar motivo de cancelamento:', err);
                }
            })();
        }
    }, [isOpen, event, user]);

    const handleDeleteOpenChange = (open: boolean) => {
        const isNurseViewer = user?.role === 'NURSE' || user?.role === 'ENFERMEIRA';

        if (open && event.status === 'CANCELLED') {
            toast.error('Esta consulta já foi cancelada.');
            return;
        }

        if (open && event.status === 'COMPLETED') {
            toast.error('Não é possível cancelar uma consulta já concluída.');
            return;
        }

        if (open && !canCancel && !isNurseViewer) {
            toast.error('Só é possível cancelar consultas com mais de 2 dias de antecedência.');
            return;
        }

        setIsDeleteOpen(open);
        if (open) setIsOpen(false);
    };

    const handleEditClick = () => {
        const isNurseViewer = user?.role === 'NURSE' || user?.role === 'ENFERMEIRA';

        if (!canEdit) {
            if (event.status === 'CANCELLED') {
                toast.error('Não é possível editar uma consulta cancelada.');
            } else if (event.status === 'COMPLETED') {
                toast.error('Não é possível editar uma consulta já concluída.');
            } else if (event.status === 'CONFIRMED' && !isNurseViewer) {
                toast.error('Não é possível editar uma consulta já confirmada.');
            } else if (!isNurseViewer) {
                toast.error('Só é possível editar consultas com mais de 2 dias de antecedência.');
            }
            return;
        }
        setIsOpen(false);
        setIsEditOpen(true);
    };

    const handleCancelClick = () => {
        if (event.status === 'CANCELLED') {
            toast.error(
                appointmentDetail?.isFollowUp
                    ? 'Este retorno já foi cancelado.'
                    : 'Esta consulta já foi cancelada.'
            );
            return;
        }

        if (!canCancel) {
            toast.error(
                'Você não pode cancelar porque falta menos de 2 dias. Favor entrar em contato com a enfermeira.',
                { duration: 5000 }
            );
            return;
        }

        handleDeleteOpenChange(true);
    };

    const getPaymentMessage = () => {
        if (!currentEvent) return 'Pagamento pendente';
        if (currentEvent.status === 'CANCELLED') {
            return 'Consulta cancelada';
        }
        if (currentEvent.paymentConfirmed) {
            return 'Pagamento realizado';
        }
        if (currentEvent.status === 'SCHEDULED') {
            return 'Confirmação de consulta pendente';
        }
        if (currentEvent.status === 'CONFIRMED' && !currentEvent.paymentConfirmed) {
            return 'Pagamento pendente';
        }
        return 'Pagamento pendente';
    };

    const paymentMessage = getPaymentMessage();

    const handleScheduleFollowUp = () => {
        if (appointmentDetail) {
            router.push(
                `/calendario/agendar?followUp=true&originAppointmentId=${event.id}&nurseId=${appointmentDetail.nurseId}&serviceId=${appointmentDetail.serviceId}&patientId=${appointmentDetail.patientId}`
            );
            setIsOpen(false);
        }
    };

    return (
        <>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>{children}</DialogTrigger>
                <DialogContent className="[&>button]:hover:bg-primary [&>button]:hover:text-white [&>button]:transition [&>button]:ease-in-out [&>button]:duration [&>button]:rounded-md [&>button]:p-2 [&>button]:cursor-pointer">
                    <DialogHeader>
                        <DialogTitle>
                            {appointmentDetail?.isFollowUp
                                ? event.title.replace('Consulta', 'Retorno')
                                : event.title}
                        </DialogTitle>
                        <DialogDescription className="sr-only">
                            Detalhes da consulta agendada
                        </DialogDescription>
                    </DialogHeader>

                    <ScrollArea className="max-h-[80vh]">
                        <div className="space-y-4 p-4">
                            <div className="flex items-start gap-2">
                                <User className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                <div>
                                    {/* If current viewer is a nurse, show 'Paciente' label instead */}
                                    <p className="text-sm font-medium">
                                        {user?.role === 'NURSE' || user?.role === 'ENFERMEIRA'
                                            ? 'Paciente'
                                            : 'Enfermeira'}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {event.user.name}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-2">
                                <Calendar className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium">Data</p>
                                    <p className="text-sm text-muted-foreground">
                                        {format(startDate, "EEEE, dd 'de' MMMM 'de' yyyy", {
                                            locale: ptBR,
                                        }).replace(/^\w/, (c) => c.toUpperCase())}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-2">
                                <Clock className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium">Horário</p>
                                    <p className="text-sm text-muted-foreground">
                                        De {format(startDate, 'HH:mm')} às{' '}
                                        {format(endDate, 'HH:mm')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-2">
                                <CircleDollarSign className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium">Pagamento</p>
                                    <p className="text-sm text-muted-foreground">
                                        {paymentMessage}
                                    </p>
                                </div>
                            </div>

                            {event.status === 'CANCELLED' && cancellationReason ? (
                                <div className="flex items-start gap-2">
                                    <AlertCircle className="mt-1 size-4 shrink-0 text-destructive" />
                                    <div>
                                        <p className="text-sm font-medium text-destructive">
                                            Motivo do Cancelamento
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {cancellationReason}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                event.observation &&
                                event.observation.trim() !== '' && (
                                    <div className="flex items-start gap-2">
                                        <Text className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                        <div>
                                            <p className="text-sm font-medium">Observação</p>
                                            <p className="text-sm text-muted-foreground">
                                                {event.observation}
                                            </p>
                                        </div>
                                    </div>
                                )
                            )}

                            {/* Show origin appointment info if this is a follow-up */}
                            {appointmentDetail?.isFollowUp && originAppointmentInfo && (
                                <div className="flex items-start gap-2">
                                    <CalendarPlus className="mt-1 size-4 shrink-0 text-muted-foreground" />
                                    <div>
                                        <p className="text-sm font-medium">
                                            Retorno da consulta ocorrida em:
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {originAppointmentInfo.date &&
                                                format(
                                                    new Date(originAppointmentInfo.date),
                                                    "dd 'de' MMMM 'de' yyyy",
                                                    { locale: ptBR }
                                                )}
                                            {originAppointmentInfo.startTime &&
                                                originAppointmentInfo.endTime && (
                                                    <>
                                                        {' -'} De {originAppointmentInfo.startTime}{' '}
                                                        às {originAppointmentInfo.endTime}
                                                    </>
                                                )}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    <div className="flex items-center justify-between gap-2">
                        {!appointmentHasPassed && (
                            <Button
                                variant="destructive"
                                onClick={handleCancelClick}
                                className={
                                    !canCancel || event.status === 'CANCELLED'
                                        ? 'opacity-60 cursor-not-allowed'
                                        : ''
                                }
                            >
                                Cancelar {appointmentDetail?.isFollowUp ? 'Retorno' : 'Consulta'}
                            </Button>
                        )}
                        <div className="flex gap-2 ml-auto">
                            {user?.role === 'NURSE' ? (
                                <ConfirmPaymentModal
                                    appointmentId={currentEvent.id}
                                    paymentConfirmed={currentEvent.paymentConfirmed}
                                    status={currentEvent.status}
                                    onSuccess={async () => {
                                        try {
                                            const response = await api.get(
                                                `/appointments/${event.id}`
                                            );
                                            setAppointmentDetail(response.data);
                                            setCurrentEvent((prev) => ({
                                                ...prev,
                                                paymentConfirmed: response.data.paymentConfirmed,
                                                status: response.data.status,
                                            }));
                                        } catch (error) {
                                            console.error('Erro ao recarregar dados:', error);
                                        }
                                    }}
                                />
                            ) : null}

                            {user?.role === 'PATIENT' &&
                                appointmentDetail?.status === 'COMPLETED' && (
                                    <Button
                                        onClick={() => {
                                            setIsOpen(false);
                                            setIsRatingOpen(true);
                                        }}
                                        disabled={hasRating}
                                        className={hasRating ? 'opacity-50 cursor-not-allowed' : ''}
                                    >
                                        {hasRating ? 'Já avaliado' : 'Avaliar'}
                                        <Star fill={'#FCD34D'} className="size-4 text-yellow-300" />
                                    </Button>
                                )}

                            {followUpEligibility?.canSchedule && (
                                <Button
                                    onClick={handleScheduleFollowUp}
                                    className="flex items-center gap-2"
                                >
                                    Agendar Retorno
                                    <CalendarPlus className="size-4" />
                                </Button>
                            )}

                            {!appointmentHasPassed && (
                                <Button
                                    variant="default"
                                    onClick={handleEditClick}
                                    className={!canEdit ? 'opacity-60 cursor-not-allowed' : ''}
                                    disabled={!canEdit}
                                >
                                    Editar
                                </Button>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            <EditAppointmentDialog
                event={event}
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
            />

            <RatingModal
                appointment={
                    appointmentDetail &&
                    appointmentDetail.id &&
                    appointmentDetail.nurseId &&
                    appointmentDetail.patientId
                        ? {
                              id: appointmentDetail.id,
                              nurseId: appointmentDetail.nurseId,
                              patientId: appointmentDetail.patientId,
                          }
                        : { id: '', nurseId: '', patientId: '' }
                }
                isOpen={isRatingOpen}
                onClose={() => setIsRatingOpen(false)}
                onSuccess={() => setHasRating(true)}
            />

            <DeleteConfirmationDialog
                isOpen={isDeleteOpen}
                isFollowUp={appointmentDetail?.isFollowUp}
                onConfirm={async (reason) => {
                    try {
                        toast.loading('Cancelando consulta...', { id: 'cancel-appointment' });

                        const success = await cancelAppointment(
                            typeof event.id === 'number' ? event.id.toString() : event.id,
                            reason
                        );

                        toast.dismiss('cancel-appointment');

                        if (success) {
                            toast.success('Consulta cancelada com sucesso!');
                            setIsDeleteOpen(false);

                            setIsOpen(false);

                            setTimeout(() => {
                                window.location.href = '/calendario';
                            }, 500);
                        } else {
                            toast.error('Erro ao cancelar consulta');
                        }
                    } catch (error: unknown) {
                        toast.dismiss('cancel-appointment');

                        const err = asAxiosError(error);
                        if (err?.response?.data?.message) {
                            const errorMsg = err.response.data.message;
                            if (typeof errorMsg === 'string') {
                                toast.error(errorMsg);
                            } else if (Array.isArray(errorMsg)) {
                                errorMsg.forEach((msg: string) => toast.error(msg));
                            }
                        } else if (err?.response?.status === 400) {
                            toast.error(
                                'Não é possível cancelar esta consulta. Verifique se há mais de 2 dias de antecedência.'
                            );
                        } else if (err?.response?.status === 403) {
                            toast.error('Você não tem permissão para cancelar esta consulta.');
                        } else {
                            toast.error('Erro ao cancelar consulta');
                        }

                        console.error(err);
                    } finally {
                        setIsDeleteOpen(false);
                    }
                }}
                onCancel={() => setIsDeleteOpen(false)}
            />
        </>
    );
}
