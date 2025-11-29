import { api } from '@/lib/axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { addMinutes, format, parse, setHours, setMinutes } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { useCalendar } from './calendar-context';
import { ChangeConfirmationDialog } from './change-confirmation-dialog';
import { DateTimePicker } from './date-time-picker';
import { useDisclosure } from './hooks';
import type { IEvent } from './interfaces';
import {
    Modal,
    ModalClose,
    ModalContent,
    ModalDescription,
    ModalFooter,
    ModalHeader,
    ModalTitle,
    ModalTrigger,
} from './responsive-modal';
import { eventSchema, type TEventFormData } from './schemas';
import { Button } from './ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from './ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';

interface IProps {
    children: ReactNode;
    startDate?: Date;
    startTime?: { hour: number; minute: number };
    event?: IEvent;
}

interface Nurse {
    id: string;
    name: string;
    email: string;
    coren: string;
    imageUrl: string;
    picturePath?: string;
}

interface Service {
    id: string;
    title: string;
    duration: number;
    price: number;
    description: string;
    active: boolean;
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
            const timeString = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;
            slots.push(timeString);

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
    const dayOfWeek = date.getDay();
    const weekDay = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'][
        dayOfWeek
    ];

    return schedules.some((schedule) => schedule.dayOfWeek === weekDay && schedule.isAvailable);
}

function getWeekdayName(date: Date): string {
    return format(date, 'EEEE', { locale: ptBR });
}

function getAvailableDaysText(schedules: Schedule[]): string {
    const availableDays = new Set<number>();

    for (const schedule of schedules) {
        if (schedule.isAvailable) {
            const dayNumber = convertWeekDay(schedule.dayOfWeek);
            if (dayNumber !== -1) {
                availableDays.add(dayNumber);
            }
        }
    }

    return Array.from(availableDays)
        .sort()
        .map((day) => getWeekdayName(new Date(2023, 0, day + 1)))
        .join(', ');
}

export function AddEditEventDialog({ children, startDate, startTime, event }: IProps) {
    const { isOpen, onClose, onToggle } = useDisclosure();
    const { addEvent, updateEvent } = useCalendar();
    const isEditing = !!event;
    const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
    const [formValues, setFormValues] = useState<TEventFormData | null>(null);
    const [services, setServices] = useState<Service[]>([]);
    const [nurses, setNurses] = useState<Nurse[]>([]);
    const [nurseSchedules, setNurseSchedules] = useState<Schedule[]>([]);
    const [availableTimes, setAvailableTimes] = useState<string[]>([]);
    const [selectedNurseId, setSelectedNurseId] = useState<string>('');
    const [selectedServiceId, setSelectedServiceId] = useState<string>('');

    useEffect(() => {
        if (isOpen) {
            const fetchServices = async () => {
                try {
                    const response = await api.get<Service[]>('/services/active');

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
                    console.error('Erro ao buscar serviços:', error);
                    toast.error('Erro ao carregar os serviços disponíveis');
                }
            };
            fetchServices();
        }
    }, [isOpen]);

    const initialDates = useMemo(() => {
        if (!isEditing && !event) {
            if (!startDate) {
                const now = new Date();
                return { startDate: now, endDate: addMinutes(now, 30) };
            }
            let start = new Date(startDate);
            if (startTime) {
                start.setHours(startTime.hour);
                start.setMinutes(startTime.minute);
                start.setSeconds(0);
            }
            const end = addMinutes(start, 30);
            return { startDate: start, endDate: end };
        }

        return {
            startDate: new Date(event.startDate),
            endDate: new Date(event.endDate),
        };
    }, [startDate, startTime, event, isEditing]);

    const form = useForm<TEventFormData>({
        resolver: zodResolver(eventSchema),
        defaultValues: {
            title: event?.title ?? '',
            observation: event?.observation ?? '',
            startDate: event ? new Date(event.startDate) : initialDates.startDate,
            endDate: event ? new Date(event.endDate) : initialDates.endDate,
            nurse: event?.nurse ?? '',
            service: event?.service ?? '',
            color: event?.color ?? 'blue',
        },
    });

    useEffect(() => {
        const selectedService = services.find((s) => s.title === form.getValues('service'));
        if (selectedService) {
            const fetchNurses = async () => {
                try {
                    const response = await api.get<Nurse[]>(
                        `/services/${selectedService.id}/nurses`
                    );
                    setNurses(response.data);

                    if (response.data.length === 0) {
                        form.setValue('nurse', '', { shouldValidate: true });
                    }
                } catch (error) {
                    console.error('Erro ao buscar enfermeiras:', error);
                    toast.error('Erro ao carregar enfermeiras disponíveis');
                    setNurses([]);
                }
            };
            fetchNurses();
        } else {
            setNurses([]);
            form.setValue('nurse', '', { shouldValidate: true });
        }
    }, [services, form.getValues('service')]);

    useEffect(() => {
        if (isOpen) {
            const getSafeDate = (date: unknown) => {
                if (date instanceof Date) return date;
                if (typeof date === 'string' || typeof date === 'number') return new Date(date);
                return new Date();
            };

            const allowedColors = ['blue', 'green', 'red', 'yellow', 'purple', 'orange'] as const;
            const getSafeColor = (color: unknown): (typeof allowedColors)[number] => {
                return allowedColors.includes(color as (typeof allowedColors)[number])
                    ? (color as (typeof allowedColors)[number])
                    : 'blue';
            };

            const formValues: TEventFormData = event
                ? {
                      title: event.title ?? '',
                      nurse: event.nurse ?? '',
                      service: event.service ?? '',
                      observation: event.observation ?? '',
                      startDate: getSafeDate(event.startDate),
                      endDate: getSafeDate(event.endDate),
                      color: getSafeColor(event.color),
                  }
                : {
                      title: '',
                      nurse: '',
                      service: '',
                      observation: '',
                      startDate: getSafeDate(initialDates.startDate),
                      endDate: getSafeDate(initialDates.endDate),
                      color: 'blue',
                  };

            form.reset(formValues, {
                keepDefaultValues: true,
            });
        }
    }, [event, initialDates, form, isOpen]);

    const onSubmit = async (values: TEventFormData) => {
        if (!(values.startDate instanceof Date) || !(values.endDate instanceof Date)) {
            toast.error('Datas inválidas');
            return;
        }

        if (values.startDate >= values.endDate) {
            toast.error('A data de início deve ser menor que a data de fim');
            return;
        }

        const duration = (values.endDate.getTime() - values.startDate.getTime()) / (1000 * 60);
        if (duration <= 0) {
            toast.error('A duração da consulta deve ser maior que zero');
            return;
        }

        if (isEditing && event) {
            const hasChanges =
                values.startDate.getTime() !== new Date(event.startDate).getTime() ||
                values.endDate.getTime() !== new Date(event.endDate).getTime() ||
                values.service !== event.service ||
                values.observation !== event.observation ||
                values.color !== event.color;

            if (hasChanges) {
                setFormValues(values);
                setIsConfirmationOpen(true);
                return;
            }
        }

        await handleSaveEvent(values);
    };

    const handleSaveEvent = (values: TEventFormData) => {
        try {
            const startDate =
                values.startDate instanceof Date ? values.startDate : new Date(values.startDate);
            const endDate =
                values.endDate instanceof Date ? values.endDate : new Date(values.endDate);

            const formattedEvent: IEvent = {
                ...values,
                startDate: format(startDate, "yyyy-MM-dd'T'HH:mm:ss"),
                endDate: format(endDate, "yyyy-MM-dd'T'HH:mm:ss"),
                id: isEditing ? event!.id : Math.floor(Math.random() * 1000000),
                user: isEditing
                    ? event!.user
                    : {
                          id: Math.floor(Math.random() * 1000000).toString(),
                          name: 'Jeraidi Yassir',
                          picturePath: null,
                      },
                color: values.color,
                observation: values.observation || '',
            };

            if (isEditing) {
                updateEvent(formattedEvent);
                toast.success('Consulta atualizada com sucesso');
            } else {
                addEvent(formattedEvent);
                toast.success('Consulta criada com sucesso');
            }

            onClose();
            form.reset();
            setIsConfirmationOpen(false);
            setFormValues(null);
        } catch (error) {
            console.error(`Erro ao ${isEditing ? 'editar' : 'adicionar'} consulta:`, error);
            toast.error(`Falha ao ${isEditing ? 'editar' : 'adicionar'} consulta`);
        }
    };

    const handleConfirmDateChange = () => {
        if (formValues) {
            handleSaveEvent(formValues);
        }
    };

    const handleCancelDateChange = () => {
        setIsConfirmationOpen(false);
        setFormValues(null);
        if (event) {
            form.setValue('startDate', new Date(event.startDate));
            form.setValue('endDate', new Date(event.endDate));
        }
    };

    return (
        <>
            <Modal open={isOpen} onOpenChange={onToggle} modal={false}>
                <ModalTrigger asChild>{children}</ModalTrigger>
                <ModalContent>
                    <ModalHeader>
                        <ModalTitle>{isEditing ? 'Editar Consulta' : 'Nova Consulta'}</ModalTitle>
                        <ModalDescription>
                            {isEditing
                                ? 'Altere os detalhes da consulta.'
                                : 'Agende uma nova consulta no calendário.'}
                        </ModalDescription>
                    </ModalHeader>

                    <Form {...form}>
                        <form
                            id="event-form"
                            onSubmit={form.handleSubmit(onSubmit)}
                            className="grid gap-4 py-4"
                        >
                            <FormField
                                control={form.control}
                                name="service"
                                render={({ field }) => {
                                    return (
                                        <FormItem className="w-full">
                                            <FormLabel className="required">
                                                Tipo da Consulta
                                            </FormLabel>
                                            <Select
                                                onValueChange={(value: string) => {
                                                    const selectedService = services.find(
                                                        (s) => s.title === value
                                                    );
                                                    field.onChange(value);
                                                    form.setValue('title', value, {
                                                        shouldDirty: true,
                                                    });

                                                    if (selectedService) {
                                                        const startDate =
                                                            form.getValues('startDate');
                                                        if (startDate instanceof Date) {
                                                            const endDate = addMinutes(
                                                                startDate,
                                                                selectedService.duration
                                                            );
                                                            form.setValue('endDate', endDate, {
                                                                shouldDirty: true,
                                                                shouldValidate: true,
                                                            });
                                                        }
                                                    }
                                                }}
                                                value={field.value}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Selecione um tipo de consulta" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {services.length > 0 ? (
                                                        services.map((service) => (
                                                            <SelectItem
                                                                key={service.id}
                                                                value={service.title}
                                                            >
                                                                <div className="flex flex-col gap-1">
                                                                    <span className="font-medium">
                                                                        {service.title}
                                                                    </span>
                                                                    <span className="text-xs text-muted-foreground">
                                                                        Duração: {service.duration}{' '}
                                                                        minutos
                                                                    </span>
                                                                </div>
                                                            </SelectItem>
                                                        ))
                                                    ) : (
                                                        <div className="relative flex items-center justify-center py-4">
                                                            <p className="text-sm text-muted-foreground">
                                                                {isEditing
                                                                    ? 'Não há serviços disponíveis'
                                                                    : 'Não há serviços com enfermeiras disponíveis'}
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
                                name="nurse"
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <FormLabel className="required">Resposável</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value}
                                            disabled={isEditing}
                                        >
                                            <FormControl>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue
                                                        placeholder="Selecione a enfermeira"
                                                        {...(isEditing && event?.nurse
                                                            ? { children: event.nurse }
                                                            : {})}
                                                    />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {nurses.length > 0 ? (
                                                    nurses.map((nurse) => (
                                                        <SelectItem
                                                            key={nurse.id}
                                                            value={nurse.name}
                                                        >
                                                            <div className="flex flex-col">
                                                                <span>{nurse.name}</span>
                                                                <span className="text-xs text-muted-foreground">
                                                                    COREN: {nurse.coren}
                                                                </span>
                                                            </div>
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <div className="relative flex items-center justify-center py-4">
                                                        <p className="text-sm text-muted-foreground">
                                                            {isEditing
                                                                ? 'Não há enfermeiras cadastradas'
                                                                : form.getValues('service')
                                                                  ? 'Não há enfermeiras disponíveis para este serviço'
                                                                  : 'Selecione um serviço primeiro'}
                                                        </p>
                                                    </div>
                                                )}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="observation"
                                render={({ field, fieldState }) => (
                                    <FormItem>
                                        <FormLabel htmlFor="observation">Observações</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                {...field}
                                                id="observation"
                                                name="observation"
                                                placeholder="Digite observações (opcional)"
                                                className={
                                                    fieldState.invalid ? 'border-red-500' : ''
                                                }
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="startDate"
                                render={({ field }) => (
                                    <DateTimePicker
                                        form={form}
                                        field={field}
                                        isEditing={isEditing}
                                        label="Data e Horário"
                                    />
                                )}
                            />
                        </form>
                    </Form>
                    <ModalFooter className="flex justify-end gap-2">
                        <ModalClose asChild>
                            <Button type="button" variant="outline">
                                Cancelar
                            </Button>
                        </ModalClose>
                        <Button form="event-form" type="submit" variant="default">
                            {isEditing ? 'Salvar Alterações' : 'Criar Evento'}
                        </Button>
                    </ModalFooter>
                </ModalContent>
            </Modal>

            <ChangeConfirmationDialog
                isOpen={isConfirmationOpen}
                onConfirm={handleConfirmDateChange}
                onCancel={handleCancelDateChange}
                title="Confirmar alterações"
                description="Tem certeza que deseja salvar as alterações feitas nesta consulta?"
            />
        </>
    );
}
