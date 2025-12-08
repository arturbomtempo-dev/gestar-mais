'use client';

import { CalendarProvider } from '@/components/calendar_components/calendar-context';
import { Button } from '@/components/calendar_components/ui/button';
import { Calendar } from '@/components/calendar_components/ui/calendar';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/calendar_components/ui/form';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/calendar_components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/calendar_components/ui/select';
import { Textarea } from '@/components/calendar_components/ui/textarea';
import { AuthContext } from '@/contexts/AuthContext';
import { api } from '@/lib/axios';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { asAxiosError } from '@/types/axios-error';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ReactElement } from 'react';
import { useCallback, useContext, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

type FormData = z.infer<typeof agendamentoSchema>;

const agendamentoSchema = z.object({
    nurseId: z.string().min(1, { message: 'Selecione uma enfermeira' }),
    serviceId: z.string().min(1, { message: 'Selecione um serviço' }),
    color: z.enum(['blue', 'green', 'red', 'yellow', 'purple', 'orange']),
    date: z
        .date()
        .refine((date) => date != null, { message: 'Selecione uma data' })
        .refine((date) => date > new Date(), { message: 'A data deve ser futura' }),
    time: z.string().min(1, { message: 'Selecione um horário' }),
    notes: z.string(),
});
interface Service {
    id: string;
    title: string;
    description: string;
    value: string;
    modality: string;
    duration: number;
    active: boolean;
    prerequisite: string;
    imageUrl: string;
}

interface Nurse {
    id: string;
    name: string;
    email: string;
    coren: string;
    imageUrl: string;
    picturePath?: string;
}

interface Schedule {
    id: string;
    nurseId: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
    createdAt: string;
    updatedAt: string;
}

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
    return weekDays[day as keyof typeof weekDays] || 0;
}

function getWeekdayName(date: Date): string {
    const days = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    return days[date.getDay()];
}

function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

function minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

function generateTimeSlotsForDay(
    ranges: { startTime: string; endTime: string }[],
    intervalMinutes = 30
): string[] {
    console.log('Gerando slots para os horários:', ranges);
    const timeSlots: string[] = [];

    if (ranges.length === 0) {
        const defaultSchedule = { startTime: '08:00', endTime: '17:00' };
        let currentMinutes = timeToMinutes(defaultSchedule.startTime);
        const endMinutes = timeToMinutes(defaultSchedule.endTime);

        while (currentMinutes < endMinutes) {
            timeSlots.push(minutesToTime(currentMinutes));
            currentMinutes += intervalMinutes;
        }
    } else {
        ranges.forEach((range) => {
            let currentMinutes = timeToMinutes(range.startTime);
            const endMinutes = timeToMinutes(range.endTime);

            while (currentMinutes < endMinutes) {
                timeSlots.push(minutesToTime(currentMinutes));
                currentMinutes += intervalMinutes;
            }
        });
    }

    console.log('Slots gerados:', timeSlots);
    return timeSlots;
}

function isTimeInRanges(time: string, ranges: { startTime: string; endTime: string }[]): boolean {
    const timeInMinutes = timeToMinutes(time);
    return ranges.some((range) => {
        const startMinutes = timeToMinutes(range.startTime);
        const endMinutes = timeToMinutes(range.endTime);
        return timeInMinutes >= startMinutes && timeInMinutes < endMinutes;
    });
}

function isDayAvailable(date: Date, schedules: Schedule[]): boolean {
    const dayOfWeek = date.getDay();
    return schedules.some((schedule) => convertWeekDay(schedule.dayOfWeek) === dayOfWeek);
}

function getAvailableDaysText(schedules: Schedule[]): string {
    const availableSchedules = schedules.filter((s) => s.isAvailable);
    const availableDays = new Set(availableSchedules.map((s) => convertWeekDay(s.dayOfWeek)));
    return Array.from(availableDays)
        .sort()
        .map((day) => getWeekdayName(new Date(2023, 0, day + 1)))
        .join(', ');
}

function AgendarPageContent(): ReactElement {
    const searchParams = useSearchParams();
    const isFollowUpMode = searchParams.get('followUp') === 'true';
    const originAppointmentId = searchParams.get('originAppointmentId');
    const preselectedNurseId = searchParams.get('nurseId');
    const preselectedServiceId = searchParams.get('serviceId');
    const preselectedPatientId = searchParams.get('patientId');

    const [nurseSchedules, setNurseSchedules] = useState<Schedule[]>([]);
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const router = useRouter();
    const [services, setServices] = useState<Service[]>([]);
    const [nurses, setNurses] = useState<Nurse[]>([]);
    const [isLoadingServices, setIsLoadingServices] = useState(true);
    const [isLoadingNurses, setIsLoadingNurses] = useState(false);
    const [preloadedPatient, setPreloadedPatient] = useState<Nurse | null>(null);
    const [preloadedService, setPreloadedService] = useState<Service | null>(null);

    const authContext = useContext(AuthContext);
    if (!authContext) {
        throw new Error('AgendarPage deve ser usado dentro de um AuthProvider');
    }
    const { user } = authContext;
    const isNurseUser = user?.role === 'NURSE' || user?.role === 'ENFERMEIRA';

    const form = useForm<FormData>({
        resolver: zodResolver(agendamentoSchema),
        defaultValues: {
            nurseId: '',
            serviceId: '',
            color: 'blue',
            date: undefined as unknown as Date,
            time: '',
            notes: '',
        },
    });

    const loadNursesForService = async (serviceId: string) => {
        setIsLoadingNurses(true);
        setNurses([]);
        setNurseSchedules([]);
        form.setValue('date', undefined as unknown as Date);
        form.setValue('time', '');

        try {
            const response = await api.get<Nurse[]>(`/services/${serviceId}/nurses`);
            setNurses(response.data);
        } catch (error) {
            toast.error('Erro ao carregar enfermeiras disponíveis');
            console.error(error);
        } finally {
            setIsLoadingNurses(false);
        }
    };

    const loadAvailableTimesForDate = useCallback(
        (date: Date): boolean => {
            if (!date) {
                setAvailableTimes([]);
                return false;
            }

            const selectedNurseId = form.getValues('nurseId');
            if (!selectedNurseId) {
                toast.error('Selecione uma enfermeira primeiro');
                return false;
            }

            console.log('Carregando horários para data:', date);
            console.log('Horários da enfermeira:', nurseSchedules);

            const dayOfWeek = date.getDay();
            const weekDay = [
                'SUNDAY',
                'MONDAY',
                'TUESDAY',
                'WEDNESDAY',
                'THURSDAY',
                'FRIDAY',
                'SATURDAY',
            ][dayOfWeek];
            console.log('Dia da semana:', weekDay);

            const daySchedules = nurseSchedules
                .filter((schedule) => schedule.dayOfWeek === weekDay && schedule.isAvailable)
                .map((schedule) => ({
                    startTime: schedule.startTime,
                    endTime: schedule.endTime,
                }));

            console.log('Horários disponíveis para', weekDay + ':', daySchedules);

            if (daySchedules.length === 0) {
                const errorMessage = isNurseUser
                    ? 'Você não tem horários disponíveis neste dia. Configure seus horários de atendimento.'
                    : `A enfermeira não atende neste dia. Dias disponíveis: ${getAvailableDaysText(nurseSchedules)}`;
                toast.error(errorMessage);
                setAvailableTimes([]);
                form.setValue('date', undefined as unknown as Date);
                return false;
            }

            const slots = generateTimeSlotsForDay(daySchedules);
            console.log('Slots gerados:', slots);

            if (slots.length === 0) {
                const errorMessage = isNurseUser
                    ? 'Você não tem horários disponíveis para este dia. Modifique seus horários de atendimento.'
                    : 'Nenhum horário disponível para este dia';
                toast.error(errorMessage);
                form.setValue('date', undefined as unknown as Date);
                return false;
            }

            setAvailableTimes(slots);
            return true;
        },
        [form, nurseSchedules, isNurseUser]
    );

    const loadNurseSchedules = useCallback(
        async (nurseId: string) => {
            try {
                const response = await api.get<Schedule[]>(`/schedules/nurse/${nurseId}`);

                console.log('Horários carregados:', response.data);
                if (response.data.length === 0) {
                    toast.error('Enfermeira não possui horários cadastrados');
                    return;
                }

                setNurseSchedules(response.data);

                form.setValue('time', '');

                const availableSchedules = response.data.filter((s) => s.isAvailable);

                if (availableSchedules.length === 0) {
                    toast.error('Enfermeira não possui horários disponíveis no momento');
                    return;
                }

                const availableDays = getAvailableDaysText(response.data);
                toast.success(`Atende: ${availableDays}`, { duration: 3000 });

                const currentDate = form.getValues('date');
                if (currentDate) {
                    loadAvailableTimesForDate(currentDate);
                }
            } catch (error) {
                console.error('Erro ao carregar horários:', error);
                toast.error('Erro ao carregar horários da enfermeira');
            }
        },
        [form, loadAvailableTimesForDate]
    );

    useEffect(() => {
        async function loadServices() {
            // Se estiver em modo de retorno, não precisa carregar todos os serviços
            if (isFollowUpMode) {
                setIsLoadingServices(false);
                return;
            }

            try {
                const response = await api.get<Service[]>('/services');
                const servicesWithNurses = await Promise.all(
                    response.data.map(async (service) => {
                        const nursesResponse = await api.get<Nurse[]>(
                            `/services/${service.id}/nurses`
                        );
                        return {
                            service,
                            hasNurses: nursesResponse.data.length > 0,
                        };
                    })
                );
                const filteredServices = servicesWithNurses
                    .filter((item) => item.hasNurses)
                    .map((item) => item.service);

                setServices(filteredServices);
            } catch (error) {
                toast.error('Erro ao carregar serviços');
                console.error(error);
            } finally {
                setIsLoadingServices(false);
            }
        }
        loadServices();
    }, [isFollowUpMode]);

    // Pre-fill nurse/patient and service when in follow-up mode
    useEffect(() => {
        if (!isFollowUpMode || !preselectedServiceId || !user?.sub) return;

        console.log('🔄 Modo Retorno - Carregando dados...', {
            preselectedServiceId,
            preselectedNurseId,
            preselectedPatientId,
            isNurseUser,
        });

        const loadData = async () => {
            setIsLoadingServices(true);
            setIsLoadingNurses(true);

            try {
                // 1. SEMPRE carregar o serviço
                const serviceRes = await api.get<Service>(`/services/${preselectedServiceId}`);
                console.log('✅ Serviço:', serviceRes.data.title);
                setServices([serviceRes.data]);
                setPreloadedService(serviceRes.data);

                // 2. Para ENFERMEIRA: carregar paciente + horários da enfermeira
                if (isNurseUser && preselectedPatientId) {
                    const patientRes = await api.get<Nurse>(`/users/${preselectedPatientId}`);
                    console.log('✅ Paciente:', patientRes.data.name);
                    setNurses([patientRes.data]);
                    setPreloadedPatient(patientRes.data);

                    // Setar valores NO FORM
                    setTimeout(() => {
                        form.setValue('serviceId', preselectedServiceId, { shouldValidate: false });
                        form.setValue('nurseId', preselectedPatientId, { shouldValidate: false });
                        console.log('📝 Form values SET (enfermeira):', {
                            serviceId: preselectedServiceId,
                            nurseId: preselectedPatientId,
                        });
                    }, 100);

                    // Carregar horários DA ENFERMEIRA LOGADA
                    await loadNurseSchedules(user.sub);
                }
                // 3. Para PACIENTE: carregar enfermeira + horários dela
                else if (!isNurseUser && preselectedNurseId) {
                    const nurseRes = await api.get<Nurse>(`/users/${preselectedNurseId}`);
                    console.log('✅ Enfermeira:', nurseRes.data.name);
                    setNurses([nurseRes.data]);
                    setPreloadedPatient(nurseRes.data);

                    // Setar valores NO FORM
                    setTimeout(() => {
                        form.setValue('serviceId', preselectedServiceId, { shouldValidate: false });
                        form.setValue('nurseId', preselectedNurseId, { shouldValidate: false });
                        console.log('📝 Form values SET (paciente):', {
                            serviceId: preselectedServiceId,
                            nurseId: preselectedNurseId,
                        });
                    }, 100);

                    // Carregar horários DA ENFERMEIRA
                    await loadNurseSchedules(preselectedNurseId);
                }

                console.log('✅ TODOS os dados carregados com sucesso!');
            } catch (error) {
                console.error('❌ Erro ao carregar dados:', error);
                toast.error('Erro ao carregar dados do retorno');
            } finally {
                setIsLoadingServices(false);
                setIsLoadingNurses(false);
            }
        };

        loadData();
    }, [
        isFollowUpMode,
        preselectedServiceId,
        preselectedNurseId,
        preselectedPatientId,
        isNurseUser,
        user?.sub,
        loadNurseSchedules,
        form,
    ]);

    async function onSubmit(data: FormData) {
        try {
            if (!user?.sub) {
                toast.error('Você precisa estar logado para agendar uma consulta');
                return;
            }

            const uuidRegex =
                /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
            if (typeof user.sub !== 'string' || !uuidRegex.test(user.sub)) {
                console.error('Invalid user.sub value when creating appointment:', user);
                toast.error('ID do usuário inválido. Faça logout e entre novamente.');
                return;
            }

            const service = services.find((s: Service) => s.id === data.serviceId);

            // Em modo retorno, não precisa validar enfermeira/paciente pois vem da consulta original
            // Fora do modo retorno, validar normalmente
            if (!isFollowUpMode) {
                const nurse = nurses.find((n) => n.id === data.nurseId);

                if (!service) {
                    toast.error('Serviço não encontrado');
                    return;
                }
                if (!nurse) {
                    toast.error(
                        isNurseUser ? 'Paciente não encontrado' : 'Enfermeira não encontrada'
                    );
                    return;
                }
            }

            if (!data.date) {
                toast.error('Data não selecionada');
                return;
            }
            if (!data.time) {
                toast.error('Horário não selecionado');
                return;
            }

            const weekDay = [
                'SUNDAY',
                'MONDAY',
                'TUESDAY',
                'WEDNESDAY',
                'THURSDAY',
                'FRIDAY',
                'SATURDAY',
            ][data.date.getDay()];

            const daySchedules = nurseSchedules
                .filter((schedule) => schedule.dayOfWeek === weekDay && schedule.isAvailable)
                .map((schedule) => ({
                    startTime: schedule.startTime,
                    endTime: schedule.endTime,
                }));

            if (!isDayAvailable(data.date, nurseSchedules)) {
                toast.error(
                    `Dia indisponível. A enfermeira atende apenas: ${getAvailableDaysText(nurseSchedules)}`
                );
                return;
            }

            if (!isTimeInRanges(data.time, daySchedules)) {
                toast.error('Horário fora do período de atendimento da enfermeira');
                return;
            }

            toast.loading(isFollowUpMode ? 'Agendando retorno...' : 'Agendando consulta...', {
                id: 'scheduling',
            });

            try {
                let response;

                if (isFollowUpMode && originAppointmentId) {
                    // Create follow-up appointment
                    const followUpPayload = {
                        originAppointmentId,
                        date: format(data.date, 'yyyy-MM-dd'),
                        startTime: data.time,
                        observation: data.notes || undefined,
                    };

                    console.log('Enviando dados de retorno para API:', followUpPayload);
                    response = await api.post('/appointments/follow-up', followUpPayload);
                    console.log('Retorno criado com sucesso:', response.data);
                } else {
                    // Create regular appointment
                    // Para enfermeira: data.nurseId contém o patientId, user.sub contém o nurseId
                    // Para paciente: data.nurseId contém o nurseId, user.sub contém o patientId
                    const appointmentPayload = isNurseUser
                        ? {
                              nurseId: user.sub, // Enfermeira logada
                              patientId: data.nurseId, // Campo "Paciente" selecionado
                              serviceId: data.serviceId,
                              date: format(data.date, 'yyyy-MM-dd'),
                              startTime: data.time,
                              observation: data.notes || undefined,
                          }
                        : {
                              nurseId: data.nurseId, // Enfermeira selecionada
                              patientId: user.sub, // Paciente logado
                              serviceId: data.serviceId,
                              date: format(data.date, 'yyyy-MM-dd'),
                              startTime: data.time,
                              observation: data.notes || undefined,
                          };

                    console.log('Enviando dados para API:', appointmentPayload);
                    response = await api.post('/appointments', appointmentPayload);
                    console.log('Consulta criada com sucesso:', response.data);
                }

                toast.success(
                    isFollowUpMode
                        ? 'Retorno agendado com sucesso!'
                        : 'Consulta agendada com sucesso!'
                );

                router.push('/calendario');
            } catch (error) {
                const err = asAxiosError(error);
                console.error('Erro ao agendar consulta (raw):', error);
                console.error('Erro response.data:', err?.response?.data);

                let errorMessage = 'Não foi possível agendar a consulta. Tente novamente.';

                if (err?.response?.data) {
                    const resp = err.response.data;
                    if (Array.isArray(resp.message)) {
                        errorMessage = resp.message.join('; ');
                    } else if (resp.message) {
                        errorMessage = resp.message;
                    } else {
                        errorMessage = JSON.stringify(resp);
                    }
                } else if (err.response?.status === 409) {
                    errorMessage = 'A enfermeira não está disponível no horário selecionado.';
                } else if (err.response?.status === 400) {
                    errorMessage = 'Dados inválidos. Verifique as informações e tente novamente.';
                } else if (err.response?.status === 404) {
                    errorMessage = 'Serviço ou enfermeira não encontrados.';
                }

                toast.error(errorMessage);
            } finally {
                toast.dismiss('scheduling');
            }
        } catch (error) {
            console.error('Erro inesperado:', error);
            toast.error('Erro inesperado. Tente novamente.');
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center py-10 px-4">
            <div className="w-full max-w-3xl space-y-8">
                <div className="text-center">
                    <h1 className="text-2xl font-semibold">
                        {isFollowUpMode ? 'Agendar Retorno' : 'Agendar Consulta'}
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Preencha seus dados para agendar
                    </p>
                </div>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-8 bg-card p-6 rounded-lg border shadow-sm"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="serviceId"
                                render={({ field }) => {
                                    // Em modo retorno, sempre usa preloadedService ou busca no array
                                    const selectedService = isFollowUpMode
                                        ? preloadedService ||
                                          services.find((s) => s.id === field.value)
                                        : services.find((s) => s.id === field.value);

                                    console.log('🔍 Renderizando campo de serviço:', {
                                        fieldValue: field.value,
                                        selectedService,
                                        servicesLength: services.length,
                                        preloadedService,
                                        isFollowUpMode,
                                    });

                                    return (
                                        <FormItem className="w-full">
                                            <FormLabel>Tipo de Consulta</FormLabel>
                                            <Select
                                                onValueChange={(value) => {
                                                    field.onChange(value);
                                                    if (!isFollowUpMode) {
                                                        form.setValue('nurseId', '');
                                                        loadNursesForService(value);
                                                    }
                                                }}
                                                defaultValue={field.value}
                                                value={field.value}
                                                disabled={isLoadingServices || isFollowUpMode}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue
                                                            placeholder={
                                                                isLoadingServices
                                                                    ? 'Carregando serviços...'
                                                                    : 'Selecione o serviço'
                                                            }
                                                        >
                                                            {selectedService
                                                                ? selectedService.title
                                                                : null}
                                                        </SelectValue>
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {services.length > 0 ? (
                                                        services.map((service) => (
                                                            <SelectItem
                                                                key={service.id}
                                                                value={service.id}
                                                            >
                                                                <div>
                                                                    <div>{service.title}</div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {service.duration}min
                                                                    </div>
                                                                </div>
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="relative flex items-center justify-center py-4">
                                                            <p className="text-sm text-muted-foreground">
                                                                Não há serviços com enfermeiras
                                                                disponíveis
                                                            </p>
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    );
                                }}
                            />
                            <FormField
                                control={form.control}
                                name="nurseId"
                                render={({ field }) => {
                                    const serviceSelected = form.watch('serviceId');
                                    // Em modo de retorno, sempre usa preloadedPatient ou busca no array
                                    const selectedNurse = isFollowUpMode
                                        ? preloadedPatient ||
                                          nurses.find((n) => n.id === field.value)
                                        : nurses.find((n) => n.id === field.value);

                                    console.log('🔍 Renderizando campo de enfermeira/paciente:', {
                                        fieldValue: field.value,
                                        selectedNurse,
                                        nursesLength: nurses.length,
                                        preloadedPatient,
                                        isFollowUpMode,
                                        isNurseUser,
                                    });

                                    return (
                                        <FormItem className="w-full">
                                            <FormLabel>
                                                {isFollowUpMode && isNurseUser
                                                    ? 'Paciente'
                                                    : 'Enfermeira'}
                                            </FormLabel>
                                            <Select
                                                onValueChange={(value) => {
                                                    field.onChange(value);
                                                    if (value) {
                                                        loadNurseSchedules(value);
                                                    }
                                                }}
                                                defaultValue={field.value}
                                                value={field.value}
                                                disabled={
                                                    isLoadingNurses ||
                                                    !serviceSelected ||
                                                    isFollowUpMode
                                                }
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue
                                                            placeholder={
                                                                !serviceSelected
                                                                    ? 'Selecione um serviço'
                                                                    : isLoadingNurses
                                                                      ? 'Carregando enfermeiras...'
                                                                      : nurses.length === 0
                                                                        ? 'Nenhuma enfermeira disponível'
                                                                        : 'Selecione a enfermeira'
                                                            }
                                                        >
                                                            {selectedNurse && (
                                                                <div className="flex items-center gap-2">
                                                                    {selectedNurse.imageUrl && (
                                                                        <Image
                                                                            src={
                                                                                selectedNurse.imageUrl
                                                                            }
                                                                            alt={selectedNurse.name}
                                                                            className="w-6 h-6 rounded-full object-cover"
                                                                            width={24}
                                                                            height={24}
                                                                        />
                                                                    )}
                                                                    <span>
                                                                        {selectedNurse.name}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </SelectValue>
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {nurses.length > 0 ? (
                                                        nurses.map((nurse) => (
                                                            <SelectItem
                                                                key={nurse.id}
                                                                value={nurse.id}
                                                            >
                                                                <div className="flex items-center gap-2">
                                                                    {nurse.imageUrl && (
                                                                        <Image
                                                                            src={nurse.imageUrl}
                                                                            alt={nurse.name}
                                                                            className="w-6 h-6 rounded-full object-cover"
                                                                            width={24}
                                                                            height={24}
                                                                        />
                                                                    )}
                                                                    <div>
                                                                        <div>{nurse.name}</div>
                                                                        <div className="text-xs text-muted-foreground">
                                                                            {nurse.coren}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="relative flex items-center justify-center py-4">
                                                            <p className="text-sm text-muted-foreground">
                                                                Não há enfermeiras disponíveis
                                                            </p>
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    );
                                }}
                            />
                        </div>
                        <div className="h-px bg-border" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="date"
                                render={({ field }) => (
                                    <FormItem className="flex flex-col w-full">
                                        <FormLabel>Data</FormLabel>
                                        <Popover>
                                            <PopoverTrigger asChild>
                                                <FormControl>
                                                    <Button
                                                        variant={'outline'}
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
                                                    </Button>
                                                </FormControl>
                                            </PopoverTrigger>
                                            <PopoverContent className="w-auto p-0" align="start">
                                                <Calendar
                                                    mode="single"
                                                    selected={field.value}
                                                    onSelect={(date) => {
                                                        console.log('Data selecionada:', date);
                                                        if (date) {
                                                            const selectedNurseId =
                                                                form.getValues('nurseId');
                                                            if (selectedNurseId) {
                                                                field.onChange(date);
                                                                const isValid =
                                                                    loadAvailableTimesForDate(date);
                                                                if (!isValid) {
                                                                    field.onChange(undefined);
                                                                }
                                                            } else {
                                                                field.onChange(date);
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
                                                        sixMonthsFromNow.setMonth(
                                                            today.getMonth() + 6
                                                        );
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
                                    const selectedNurseId = form.watch('nurseId');
                                    const isDisabled =
                                        !selectedDate ||
                                        !selectedNurseId ||
                                        availableTimes.length === 0;

                                    return (
                                        <FormItem className="w-full">
                                            <FormLabel>Horário</FormLabel>
                                            <Select
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                disabled={isDisabled}
                                            >
                                                <FormControl>
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue
                                                            placeholder={
                                                                !selectedDate
                                                                    ? 'Selecione uma data primeiro'
                                                                    : !selectedNurseId
                                                                      ? 'Selecione uma enfermeira primeiro'
                                                                      : availableTimes.length === 0
                                                                        ? 'Nenhum horário disponível'
                                                                        : 'Selecione o horário'
                                                            }
                                                        />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {availableTimes.length > 0 ? (
                                                        availableTimes.map((time) => (
                                                            <SelectItem key={time} value={time}>
                                                                {time}
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="relative flex items-center justify-center py-4">
                                                            <p className="text-sm text-muted-foreground">
                                                                Nenhum horário disponível para esta
                                                                data
                                                            </p>
                                                        </div>
                                                    )}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    );
                                }}
                            />
                        </div>
                        <div className="h-px bg-border" />
                        <div>
                            <FormField
                                control={form.control}
                                name="notes"
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <FormLabel>Observações (opcional)</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                rows={3}
                                                placeholder="Alguma informação importante?"
                                                className="resize-none w-full"
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <div className="pt-4 flex flex-col gap-2">
                            <Button type="submit" className="w-full">
                                {isFollowUpMode ? 'Agendar Retorno' : 'Agendar Consulta'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => router.push('/calendario')}
                                className="w-full"
                            >
                                Cancelar
                            </Button>
                        </div>
                    </form>
                </Form>
            </div>
        </div>
    );
}

export default function AgendarPage() {
    return (
        <CalendarProvider users={[]} events={[]}>
            <AgendarPageContent />
        </CalendarProvider>
    );
}
