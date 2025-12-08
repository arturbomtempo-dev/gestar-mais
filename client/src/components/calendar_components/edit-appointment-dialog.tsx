'use client';

import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { cn } from '@/lib/utils';
import { asAxiosError } from '@/types/axios-error';
import { parseUTCDateAsLocal } from '@/utils/dateUtils';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import type { IEvent } from './interfaces';
import { Button } from './ui/button';
import { Calendar as CalendarUI } from './ui/calendar';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from './ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';

interface IProps {
    event: IEvent;
    isOpen: boolean;
    onClose: () => void;
}

interface Service {
    id: string;
    title: string;
    duration: number;
}

interface Nurse {
    id: string;
    name: string;
    imageUrl: string;
}

interface Patient {
    id: string;
    name: string;
    imageUrl: string | null;
}

interface Schedule {
    id: string;
    nurseId: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
}

const editSchema = z.object({
    serviceId: z.string().min(1, 'Selecione um serviço'),
    date: z.date({ message: 'Selecione uma data' }),
    time: z.string().min(1, 'Selecione um horário'),
    observation: z.string().optional(),
});

type EditFormData = z.infer<typeof editSchema>;

function convertWeekDay(day: string): number {
    const weekDays = {
        SUNDAY: 0,
        MONDAY: 1,
        TUESDAY: 2,
        WEDNESDAY: 3,
        THURSDAY: 4,
        FRIDAY: 5,
        SATURDAY: 6,
    };
    return weekDays[day as keyof typeof weekDays] ?? -1;
}

function generateTimeSlotsForDay(daySchedules: { startTime: string; endTime: string }[]): string[] {
    const slots: string[] = [];
    for (const schedule of daySchedules) {
        const [startHour, startMinute] = schedule.startTime.split(':').map(Number);
        const [endHour, endMinute] = schedule.endTime.split(':').map(Number);
        let currentHour = startHour;
        let currentMinute = startMinute;
        while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
            slots.push(
                `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`
            );
            currentMinute += 30;
            if (currentMinute >= 60) {
                currentMinute = 0;
                currentHour += 1;
            }
        }
    }
    return slots;
}

function isDayAvailable(date: Date, schedules: Schedule[]): boolean {
    const weekDay = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][
        date.getDay()
    ];
    return schedules.some((s) => s.dayOfWeek === weekDay && s.isAvailable);
}

function getAvailableDaysText(schedules: Schedule[]): string {
    const days = new Set<number>();
    schedules.forEach((s) => {
        if (s.isAvailable) {
            const day = convertWeekDay(s.dayOfWeek);
            if (day !== -1) days.add(day);
        }
    });
    return Array.from(days)
        .sort()
        .map((d) => format(new Date(2023, 0, d + 1), 'EEEE', { locale: ptBR }))
        .join(', ');
}

export function EditAppointmentDialog({ event, isOpen, onClose }: IProps) {
    const { user } = useAuth();
    const isNurseViewer = user?.role === 'NURSE' || user?.role === 'ENFERMEIRA';
    const [services, setServices] = useState<Service[]>([]);
    const [nurseInfo, setNurseInfo] = useState<Nurse | null>(null);
    const [patientInfo, setPatientInfo] = useState<Patient | null>(null);
    const [nurseSchedules, setNurseSchedules] = useState<Schedule[]>([]);
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [appointmentData, setAppointmentData] = useState<{
        isFollowUp?: boolean;
        nurseId?: string;
        patientId?: string;
        serviceId?: string;
        date?: string;
        startTime?: string;
        observation?: string;
    } | null>(null);

    const form = useForm<EditFormData>({
        resolver: zodResolver(editSchema),
        defaultValues: {
            serviceId: '',
            date: undefined,
            time: '',
            observation: '',
        },
    });

    const loadAvailableTimesForDate = useCallback(
        (
            date: Date,
            schedules: Schedule[] = nurseSchedules,
            showToast: boolean = true
        ): boolean => {
            if (!date) {
                setAvailableTimes([]);
                return false;
            }

            const weekDay = [
                'SUNDAY',
                'MONDAY',
                'TUESDAY',
                'WEDNESDAY',
                'THURSDAY',
                'FRIDAY',
                'SATURDAY',
            ][date.getDay()];
            const daySchedules = schedules
                .filter((s) => s.dayOfWeek === weekDay && s.isAvailable)
                .map((s) => ({ startTime: s.startTime, endTime: s.endTime }));

            if (daySchedules.length === 0) {
                if (showToast) {
                    const errorMessage = isNurseViewer
                        ? 'Você não tem horários disponíveis neste dia. Configure seus horários de atendimento.'
                        : `A enfermeira não atende neste dia. Dias disponíveis: ${getAvailableDaysText(schedules)}`;
                    toast.error(errorMessage);
                }
                setAvailableTimes([]);
                if (showToast) {
                    form.setValue('date', undefined as unknown as Date);
                }
                return false;
            }

            const slots = generateTimeSlotsForDay(daySchedules);
            if (slots.length === 0) {
                if (showToast) {
                    const errorMessage = isNurseViewer
                        ? 'Você não tem horários disponíveis para este dia. Modifique seus horários de atendimento.'
                        : 'Nenhum horário disponível para este dia';
                    toast.error(errorMessage);
                    form.setValue('date', undefined as unknown as Date);
                }
                setAvailableTimes([]);
                return false;
            }

            setAvailableTimes(slots);
            return true;
        },
        [nurseSchedules, isNurseViewer, form]
    );

    const loadAppointmentData = useCallback(async () => {
        try {
            const appointmentResponse = await api.get(`/appointments/${event.id}`);
            const appointment = appointmentResponse.data;
            setAppointmentData(appointment);

            const nurseResponse = await api.get<Nurse>(`/users/${appointment.nurseId}`);
            setNurseInfo(nurseResponse.data);

            try {
                const patientResponse = await api.get<Patient>(`/users/${appointment.patientId}`);
                setPatientInfo(patientResponse.data);
            } catch (err) {
                console.warn('Não foi possível carregar dados do paciente:', err);
            }

            const allServicesResponse = await api.get<Service[]>('/services/active');
            const nurseServicesPromises = allServicesResponse.data.map(async (service) => {
                const nursesResponse = await api.get(`/services/${service.id}/nurses`);
                return nursesResponse.data.some(
                    (nurse: { id?: string }) => nurse.id === appointment.nurseId
                )
                    ? service
                    : null;
            });
            const nurseServices = (await Promise.all(nurseServicesPromises)).filter(
                (serviceItem) => serviceItem !== null
            ) as Service[];
            setServices(nurseServices);

            const schedulesResponse = await api.get<Schedule[]>(
                `/schedules/nurse/${appointment.nurseId}`
            );
            setNurseSchedules(schedulesResponse.data);

            const appointmentDate = parseUTCDateAsLocal(appointment.date);
            form.reset({
                serviceId: appointment.serviceId,
                date: appointmentDate,
                time: appointment.startTime,
                observation: appointment.observation || '',
            });

            loadAvailableTimesForDate(appointmentDate, schedulesResponse.data, false);
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
            toast.error('Erro ao carregar dados da consulta');
        }
    }, [event, form, loadAvailableTimesForDate]);

    useEffect(() => {
        if (isOpen && event) {
            loadAppointmentData();
        }
    }, [isOpen, event, loadAppointmentData]);

    const onSubmit = async (data: EditFormData) => {
        try {
            if (!isDayAvailable(data.date, nurseSchedules)) {
                toast.error(
                    `Dia indisponível. A enfermeira atende apenas: ${getAvailableDaysText(nurseSchedules)}`
                );
                return;
            }

            if (!availableTimes.includes(data.time)) {
                toast.error('Horário selecionado não está disponível para esta data.');
                return;
            }

            toast.loading('Atualizando consulta...', { id: 'updating-appointment' });

            const isNurse = user?.role === 'NURSE' || user?.role === 'ENFERMEIRA';

            const payload: {
                date: string;
                startTime: string;
                serviceId?: string;
                observation?: string;
            } = isNurse
                ? {
                      date: format(data.date, 'yyyy-MM-dd'),
                      startTime: data.time,
                  }
                : {
                      date: format(data.date, 'yyyy-MM-dd'),
                      serviceId: data.serviceId,
                      startTime: data.time,
                      observation: data.observation?.trim() || undefined,
                  };

            await api.patch(`/appointments/${event.id}`, payload);

            toast.dismiss('updating-appointment');
            toast.success('Consulta atualizada com sucesso!');

            onClose();

            setTimeout(() => {
                window.location.href = '/calendario';
            }, 500);
        } catch (error) {
            console.error('Erro ao atualizar consulta:', error);
            toast.dismiss('updating-appointment');
            const err = asAxiosError(error);

            if (err?.response?.data?.message) {
                const errorMsg = err.response.data.message;

                if (typeof errorMsg === 'string') {
                    toast.error(errorMsg);
                } else if (Array.isArray(errorMsg)) {
                    errorMsg.forEach((msg) =>
                        toast.error(typeof msg === 'string' ? msg : String(msg))
                    );
                } else {
                    toast.error('Não foi possível atualizar a consulta.');
                }
            } else if (err?.response?.status === 400) {
                toast.error('Dados inválidos. Verifique as informações e tente novamente.');
            } else if (err?.response?.status === 403) {
                toast.error('Você não tem permissão para editar esta consulta.');
            } else if (err?.response?.status === 404) {
                toast.error('Consulta não encontrada.');
            } else {
                toast.error('Erro ao atualizar a consulta. Tente novamente.');
            }
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        Editar {appointmentData?.isFollowUp ? 'Retorno' : 'Consulta'}
                    </DialogTitle>
                    <DialogDescription>
                        Altere a data, horário ou observação{' '}
                        {appointmentData?.isFollowUp ? 'do retorno' : 'da consulta'}.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">
                        <div className="space-y-2">
                            <FormLabel>{isNurseViewer ? 'Paciente' : 'Enfermeira'}</FormLabel>
                            <div className="flex items-center gap-2 h-10 px-3 border rounded-md bg-muted">
                                {/* show patient info to nurse viewers; otherwise show nurse info */}
                                {(() => {
                                    const personInfo = isNurseViewer ? patientInfo : nurseInfo;
                                    const imageUrl = personInfo?.imageUrl;
                                    const personName = personInfo?.name;
                                    return (
                                        <>
                                            {imageUrl && personName && (
                                                <Image
                                                    src={imageUrl}
                                                    alt={personName}
                                                    width={24}
                                                    height={24}
                                                    className="rounded-full object-cover"
                                                />
                                            )}
                                            <span className="text-sm">
                                                {personName || 'Carregando...'}
                                            </span>
                                        </>
                                    );
                                })()}
                            </div>
                        </div>

                        <FormField
                            control={form.control}
                            name="serviceId"
                            render={({ field }) => {
                                const selectedService = services.find((s) => s.id === field.value);
                                return (
                                    <FormItem>
                                        <FormLabel>Tipo de Consulta</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            disabled={
                                                user?.role === 'NURSE' ||
                                                user?.role === 'ENFERMEIRA' ||
                                                appointmentData?.isFollowUp
                                            }
                                        >
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue>
                                                        {selectedService
                                                            ? selectedService.title
                                                            : 'Selecione um tipo de consulta'}
                                                    </SelectValue>
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {services.map((service) => (
                                                    <SelectItem key={service.id} value={service.id}>
                                                        <div>
                                                            <div>{service.title}</div>
                                                            <div className="text-xs text-muted-foreground">
                                                                {service.duration}min
                                                            </div>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                );
                            }}
                        />

                        <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Data</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <FormControl>
                                                <Button
                                                    variant="outline"
                                                    className={cn(
                                                        'w-full pl-3 text-left font-normal',
                                                        !field.value && 'text-muted-foreground'
                                                    )}
                                                >
                                                    {field.value
                                                        ? format(field.value, 'PPP', {
                                                              locale: ptBR,
                                                          })
                                                        : 'Selecione uma data'}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <CalendarUI
                                                mode="single"
                                                selected={field.value}
                                                onSelect={(date) => {
                                                    if (date) {
                                                        field.onChange(date);
                                                        const isValid =
                                                            loadAvailableTimesForDate(date);
                                                        if (!isValid) {
                                                            field.onChange(undefined);
                                                        }
                                                    }
                                                }}
                                                disabled={(date) => {
                                                    if (!date) return true;

                                                    const today = new Date();
                                                    today.setHours(0, 0, 0, 0);

                                                    const isNurseOrAdmin =
                                                        user?.role === 'NURSE' ||
                                                        user?.role === 'ADMIN';

                                                    if (isNurseOrAdmin) {
                                                        if (date < today) {
                                                            return true;
                                                        }
                                                    } else {
                                                        if (date <= today) {
                                                            return true;
                                                        }
                                                    }

                                                    const sixMonthsFromNow = new Date();
                                                    sixMonthsFromNow.setMonth(today.getMonth() + 6);
                                                    if (date > sixMonthsFromNow) {
                                                        return true;
                                                    }

                                                    return false;
                                                }}
                                                initialFocus
                                                locale={ptBR}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="time"
                            render={({ field }) => {
                                const selectedDate = form.watch('date');
                                const isDisabled = !selectedDate || availableTimes.length === 0;

                                return (
                                    <FormItem>
                                        <FormLabel>Horário</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            disabled={isDisabled}
                                        >
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue
                                                        placeholder={
                                                            !selectedDate
                                                                ? 'Selecione uma data primeiro'
                                                                : availableTimes.length === 0
                                                                  ? 'Nenhum horário disponível'
                                                                  : 'Selecione um horário'
                                                        }
                                                    />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {availableTimes.map((time) => (
                                                    <SelectItem key={time} value={time}>
                                                        {time}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                );
                            }}
                        />

                        <FormField
                            control={form.control}
                            name="observation"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Observação</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder={
                                                isNurseViewer
                                                    ? 'Observação do paciente (apenas leitura)'
                                                    : 'Digite observações (opcional)'
                                            }
                                            rows={3}
                                            className="resize-none"
                                            readOnly={isNurseViewer}
                                            disabled={isNurseViewer}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter className="flex gap-2">
                            <DialogClose asChild>
                                <Button type="button" variant="outline">
                                    Cancelar
                                </Button>
                            </DialogClose>
                            <Button type="submit">Salvar Alterações</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
