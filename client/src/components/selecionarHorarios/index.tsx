import { useState, useEffect, useCallback, useMemo } from 'react';
import { Button } from '../ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Plus, Trash2, Save, Loader2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '@/lib/axios';
import { useUserData } from '@/hooks/use-user-data';
import { asAxiosError } from '@/types/axios-error';

type DayOfWeek = 'SUNDAY' | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY';

type Schedule = {
    id: string;
    nurseId: string;
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
};

type ValidationError = {
    scheduleId: string;
    message: string;
};

const dayMapping: Record<string, DayOfWeek> = {
    Domingo: 'SUNDAY',
    'Segunda-feira': 'MONDAY',
    'Terça-feira': 'TUESDAY',
    'Quarta-feira': 'WEDNESDAY',
    'Quinta-feira': 'THURSDAY',
    'Sexta-feira': 'FRIDAY',
    Sábado: 'SATURDAY',
};

type SelecionarHorariosProps = {
    viewMode: boolean;
    selectedNurseId?: string;
    nurseName?: string;
};

export function SelecionarHorarios({
    viewMode,
    selectedNurseId,
    nurseName,
}: SelecionarHorariosProps) {
    const dias = useMemo(
        () => [
            'Segunda-feira',
            'Terça-feira',
            'Quarta-feira',
            'Quinta-feira',
            'Sexta-feira',
            'Sábado',
            'Domingo',
        ],
        []
    );

    const [horarios, setHorarios] = useState<Record<string, Schedule[]>>({});
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [nurseId, setNurseId] = useState<string>('');
    const [isOpen, setIsOpen] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Record<string, ValidationError>>({});
    const [schedulesToDelete, setSchedulesToDelete] = useState<string[]>([]);
    const { userData, loading: userLoading } = useUserData();

    const isPatient = userData?.role === 'PATIENT';

    const validateTimeFormat = (time: string): boolean => {
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        return timeRegex.test(time);
    };

    const validateTimeRange = (startTime: string, endTime: string): boolean => {
        if (!startTime || !endTime) return true;
        return startTime < endTime;
    };

    const checkTimeConflict = (
        dia: string,
        startTime: string,
        endTime: string,
        currentId: string
    ): boolean => {
        const daySchedules = horarios[dia] || [];

        return daySchedules.some((schedule) => {
            if (schedule.id === currentId) return false;
            if (!schedule.startTime || !schedule.endTime) return false;

            return (
                (startTime >= schedule.startTime && startTime < schedule.endTime) ||
                (endTime > schedule.startTime && endTime <= schedule.endTime) ||
                (startTime <= schedule.startTime && endTime >= schedule.endTime) ||
                endTime === schedule.startTime ||
                startTime === schedule.endTime
            );
        });
    };

    const validateSchedule = (dia: string, schedule: Schedule): string | null => {
        if (!schedule.startTime && !schedule.endTime) {
            return null;
        }

        if (!schedule.startTime || !schedule.endTime) {
            return null;
        }

        if (!validateTimeFormat(schedule.startTime) || !validateTimeFormat(schedule.endTime)) {
            return 'Formato de horário inválido (use HH:mm)';
        }

        if (!validateTimeRange(schedule.startTime, schedule.endTime)) {
            return 'Horário de início deve ser anterior ao de fim';
        }

        if (checkTimeConflict(dia, schedule.startTime, schedule.endTime, schedule.id)) {
            return 'Este horário conflita com outro horário já cadastrado';
        }

        return null;
    };

    const loadSchedules = useCallback(
        async (userId?: string) => {
            const id = userId || nurseId;
            if (!id) return;

            try {
                setLoading(true);
                const endpoint = viewMode ? `/schedules/nurse/${id}` : `/users/${id}/schedules`;
                const response = await api.get(endpoint);
                const schedules: Schedule[] = response.data;

                const schedulesByDay = dias.reduce(
                    (acc, dia) => {
                        const dayEnum = dayMapping[dia];
                        acc[dia] = schedules.filter(
                            (existingSchedule) => existingSchedule.dayOfWeek === dayEnum
                        );
                        return acc;
                    },
                    {} as Record<string, Schedule[]>
                );

                setHorarios(schedulesByDay);
            } catch (error: unknown) {
                console.error('Erro ao carregar horários:', error);
                const err = asAxiosError(error);
                if (err.response?.status === 404) {
                    setHorarios({});
                }
            } finally {
                setLoading(false);
            }
        },
        [nurseId, viewMode, dias]
    );

    useEffect(() => {
        if (viewMode && selectedNurseId) {
            setNurseId(selectedNurseId);
            loadSchedules(selectedNurseId);
            return;
        }

        if (userData?.id && !isPatient) {
            setNurseId(userData.id);
            loadSchedules(userData.id);
        }
    }, [userData, isPatient, viewMode, selectedNurseId, loadSchedules]);

    const saveSchedule = async (dia: string, startTime: string, endTime: string) => {
        const dayEnum = dayMapping[dia];
        await api.post('/schedules', {
            nurseId,
            dayOfWeek: dayEnum,
            startTime,
            endTime,
            isAvailable: true,
        });
    };

    const updateSchedule = async (
        id: string,
        startTime: string,
        endTime: string,
        isAvailable: boolean
    ) => {
        await api.patch(`/schedules/${id}`, {
            startTime,
            endTime,
            isAvailable,
        });
    };

    const deleteSchedule = async (id: string) => {
        await api.delete(`/schedules/${id}`);
    };

    const handleToggleAvailability = (dia: string, schedule: Schedule) => {
        const newAvailability = !schedule.isAvailable;

        setHorarios((prev) => ({
            ...prev,
            [dia]:
                prev[dia]?.map((existingSchedule) =>
                    existingSchedule.id === schedule.id
                        ? { ...existingSchedule, isAvailable: newAvailability }
                        : existingSchedule
                ) || [],
        }));
    };

    const addSlot = (dia: string) => {
        const tempId = `temp-${Date.now()}`;
        setHorarios((prev) => ({
            ...prev,
            [dia]: [
                ...(prev[dia] || []),
                {
                    id: tempId,
                    nurseId,
                    dayOfWeek: dayMapping[dia],
                    startTime: '',
                    endTime: '',
                    isAvailable: true,
                },
            ],
        }));
    };

    const removeSlot = (dia: string, schedule: Schedule) => {
        if (schedule.id.startsWith('temp-')) {
            setHorarios((prev) => ({
                ...prev,
                [dia]:
                    prev[dia]?.filter((existingSchedule) => existingSchedule.id !== schedule.id) ||
                    [],
            }));
            setValidationErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[schedule.id];
                return newErrors;
            });
        } else {
            setSchedulesToDelete((prev) => [...prev, schedule.id]);
            setHorarios((prev) => ({
                ...prev,
                [dia]:
                    prev[dia]?.filter((existingSchedule) => existingSchedule.id !== schedule.id) ||
                    [],
            }));
            setValidationErrors((prev) => {
                const newErrors = { ...prev };
                delete newErrors[schedule.id];
                return newErrors;
            });
        }
    };

    const updateSlot = (
        dia: string,
        schedule: Schedule,
        field: 'startTime' | 'endTime',
        value: string
    ) => {
        const updatedSchedule = { ...schedule, [field]: value };

        setHorarios((prev) => ({
            ...prev,
            [dia]:
                prev[dia]?.map((existingSchedule) =>
                    existingSchedule.id === schedule.id ? updatedSchedule : existingSchedule
                ) || [],
        }));

        const error = validateSchedule(dia, updatedSchedule);
        setValidationErrors((prev) => {
            const newErrors = { ...prev };
            if (error) {
                newErrors[schedule.id] = { scheduleId: schedule.id, message: error };
            } else {
                delete newErrors[schedule.id];
            }
            return newErrors;
        });
    };

    const saveAllChanges = async () => {
        try {
            const errors: string[] = [];
            const newValidationErrors: Record<string, ValidationError> = {};

            for (const dia of dias) {
                const daySchedules = horarios[dia] || [];

                for (const schedule of daySchedules) {
                    const error = validateSchedule(dia, schedule);
                    if (error) {
                        errors.push(`${dia}: ${error}`);
                        newValidationErrors[schedule.id] = {
                            scheduleId: schedule.id,
                            message: error,
                        };
                    }
                }
            }

            setValidationErrors(newValidationErrors);

            if (errors.length > 0) {
                toast.error('Corrija os erros antes de salvar');
                return;
            }

            setSaving(true);

            for (const scheduleId of schedulesToDelete) {
                try {
                    await deleteSchedule(scheduleId);
                } catch (error) {
                    console.error(`Erro ao deletar horário ${scheduleId}:`, error);
                }
            }

            for (const dia of dias) {
                const daySchedules = horarios[dia] || [];

                for (const schedule of daySchedules) {
                    if (schedule.startTime && schedule.endTime) {
                        if (schedule.id.startsWith('temp-')) {
                            await saveSchedule(dia, schedule.startTime, schedule.endTime);
                        } else {
                            await updateSchedule(
                                schedule.id,
                                schedule.startTime,
                                schedule.endTime,
                                schedule.isAvailable
                            );
                        }
                    }
                }
            }

            await loadSchedules();
            setValidationErrors({});
            setSchedulesToDelete([]);
            toast.success('Alterações salvas com sucesso!');
            setIsOpen(false);
        } catch (error) {
            console.error('Erro ao salvar alterações:', error);
            toast.error('Erro ao salvar alterações. Tente novamente.');
        } finally {
            setSaving(false);
        }
    };

    if (userLoading && !viewMode) return null;

    if (isPatient && !viewMode) return null;

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                setIsOpen(open);
                if (!open) {
                    setSchedulesToDelete([]);
                    loadSchedules();
                }
            }}
        >
            <DialogTrigger asChild>
                <Button className="hover:bg-hover cursor-pointer">
                    <span className="inline-flex items-center gap-2">
                        <span className="truncate">
                            {viewMode ? 'Ver horários' : 'Selecionar horários'}
                        </span>
                        <span className="hidden sm:inline-block">
                            <Clock className="h-4 w-4" />
                        </span>
                    </span>
                </Button>
            </DialogTrigger>
            <DialogContent className="[&>button]:hover:bg-primary [&>button]:hover:text-white [&>button]:transition [&>button]:ease-in-out [&>button]:duration [&>button]:rounded-md [&>button]:p-2 [&>button]:cursor-pointer  mx-auto max-h-[85vh] overflow-y-auto sm:max-w-[600px] ">
                <DialogHeader>
                    <DialogTitle>Horários de atendimento</DialogTitle>
                    <DialogDescription>
                        {viewMode
                            ? `Horários de atendimento de ${nurseName || 'enfermeira'}`
                            : 'Selecione os horários de disponibilidade para cada dia.'}
                    </DialogDescription>
                </DialogHeader>

                {loading && !viewMode ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                ) : (
                    <div className="pt-2">
                        <div className="grid grid-cols-1 gap-2">
                            {dias.map((dia) => (
                                <div
                                    key={dia}
                                    className="mb-4 flex w-full flex-col rounded-lg border p-3"
                                >
                                    <div className="mb-3 flex items-center gap-2 border-b pb-3">
                                        <Label className="flex-1 text-sm font-semibold">
                                            {dia}
                                        </Label>
                                        {!viewMode && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => addSlot(dia)}
                                                disabled={false}
                                                className="bg-primary hover:bg-hover cursor-pointer text-white hover:text-white"
                                            >
                                                <span className="inline-flex items-center gap-2">
                                                    <span className="hidden sm:inline-block">
                                                        <Plus className="h-4 w-4 text-white" />
                                                    </span>
                                                    Adicionar
                                                </span>
                                            </Button>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {!horarios[dia]?.length ? (
                                            <p className="text-muted-foreground py-2 text-center text-xs">
                                                Sem horários
                                            </p>
                                        ) : (
                                            horarios[dia]
                                                .filter(
                                                    (schedule) => !viewMode || schedule.isAvailable
                                                )
                                                .map((schedule) => (
                                                    <div
                                                        key={schedule.id}
                                                        className="space-y-2 border-b p-1.5 last:border-b-0 sm:p-2"
                                                    >
                                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                                            {/* Horários - texto no viewMode, inputs no modo de edição */}
                                                            <div className="order-1 flex min-w-0 flex-1 items-center gap-1 sm:order-2 sm:gap-2">
                                                                {viewMode ? (
                                                                    // Modo de visualização: texto em formato de balões separados
                                                                    <>
                                                                        <div className="relative min-w-0 flex-1">
                                                                            <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground hidden sm:block" />
                                                                            <div className="px-3 py-2 sm:pl-10 bg-gray-50 rounded-md border text-gray-900 font-medium text-sm flex items-center min-h-[40px]">
                                                                                {schedule.startTime}
                                                                            </div>
                                                                        </div>
                                                                        <span className="text-gray-900 flex-shrink-0 text-xs whitespace-nowrap">
                                                                            às
                                                                        </span>
                                                                        <div className="relative min-w-0 flex-1">
                                                                            <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground hidden sm:block" />
                                                                            <div className="px-3 py-2 sm:pl-10 bg-gray-50 rounded-md border text-gray-900 font-medium text-sm flex items-center min-h-[40px]">
                                                                                {schedule.endTime}
                                                                            </div>
                                                                        </div>
                                                                    </>
                                                                ) : (
                                                                    // Modo de edição: inputs
                                                                    <>
                                                                        <div className="relative min-w-0 flex-1">
                                                                            <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground hidden sm:block" />
                                                                            <Input
                                                                                type="time"
                                                                                value={
                                                                                    schedule.startTime
                                                                                }
                                                                                onChange={(e) =>
                                                                                    updateSlot(
                                                                                        dia,
                                                                                        schedule,
                                                                                        'startTime',
                                                                                        e.target
                                                                                            .value
                                                                                    )
                                                                                }
                                                                                className={`${!schedule.isAvailable ? 'text-muted-foreground bg-gray-50' : 'bg-background'} pl-3 sm:pl-10 min-w-0 flex-1 appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none ${validationErrors[schedule.id] ? 'border-red-500' : ''} md:text-base`}
                                                                                disabled={
                                                                                    !schedule.isAvailable
                                                                                }
                                                                            />
                                                                        </div>
                                                                        <span
                                                                            className={`${!schedule.isAvailable ? 'text-muted-foreground' : 'text-black'} flex-shrink-0 text-xs whitespace-nowrap`}
                                                                        >
                                                                            às
                                                                        </span>
                                                                        <div className="relative min-w-0 flex-1">
                                                                            <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground hidden sm:block" />
                                                                            <Input
                                                                                type="time"
                                                                                value={
                                                                                    schedule.endTime
                                                                                }
                                                                                onChange={(e) =>
                                                                                    updateSlot(
                                                                                        dia,
                                                                                        schedule,
                                                                                        'endTime',
                                                                                        e.target
                                                                                            .value
                                                                                    )
                                                                                }
                                                                                className={`${!schedule.isAvailable ? 'text-muted-foreground bg-gray-50' : 'bg-background'} pl-3 sm:pl-10 min-w-0 flex-1 appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none ${validationErrors[schedule.id] ? 'border-red-500' : ''} md:text-base`}
                                                                                disabled={
                                                                                    !schedule.isAvailable
                                                                                }
                                                                            />
                                                                        </div>
                                                                    </>
                                                                )}
                                                            </div>

                                                            {/* Botões - aparecem depois em mobile, juntos na mesma linha */}
                                                            <div className="order-2 flex items-center gap-2 sm:order-1 sm:contents">
                                                                {!viewMode ? (
                                                                    <>
                                                                        <Button
                                                                            type="button"
                                                                            variant="outline"
                                                                            size="sm"
                                                                            onClick={() =>
                                                                                handleToggleAvailability(
                                                                                    dia,
                                                                                    schedule
                                                                                )
                                                                            }
                                                                            disabled={false}
                                                                            className={`h-8 flex-1 cursor-pointer px-2 text-xs whitespace-nowrap sm:h-9 sm:min-w-[110px] sm:flex-none sm:px-3 sm:text-sm ${
                                                                                schedule.isAvailable
                                                                                    ? 'bg-primary hover:bg-hover border-primary text-white hover:text-white'
                                                                                    : 'text-primary hover:bg-primary border-primary bg-white hover:text-white'
                                                                            }`}
                                                                        >
                                                                            {schedule.isAvailable
                                                                                ? 'Desabilitar'
                                                                                : 'Habilitar'}
                                                                        </Button>

                                                                        <Button
                                                                            type="button"
                                                                            variant="ghost"
                                                                            size="sm"
                                                                            onClick={() =>
                                                                                removeSlot(
                                                                                    dia,
                                                                                    schedule
                                                                                )
                                                                            }
                                                                            disabled={false}
                                                                            className="h-8 w-8 flex-shrink-0 cursor-pointer p-0 hover:bg-red-400 sm:order-3 sm:h-9 sm:w-9"
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </>
                                                                ) : null}
                                                            </div>
                                                        </div>

                                                        {validationErrors[schedule.id] && (
                                                            <p className="text-xs text-red-500">
                                                                {
                                                                    validationErrors[schedule.id]
                                                                        .message
                                                                }
                                                            </p>
                                                        )}
                                                    </div>
                                                ))
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <DialogClose asChild>
                        <Button
                            variant="outline"
                            disabled={viewMode ? false : saving}
                            onClick={() => setIsOpen(false)}
                            className="cursor-pointer hover:bg-gray-200"
                        >
                            {viewMode ? 'Fechar' : 'Cancelar'}
                        </Button>
                    </DialogClose>
                    {!viewMode && (
                        <Button
                            onClick={saveAllChanges}
                            disabled={saving}
                            className="hover:bg-hover cursor-pointer"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Salvando...
                                </>
                            ) : (
                                <>
                                    <Save className="hidden sm:inline-block h-4 w-4 sm:mr-2" />
                                    Salvar
                                </>
                            )}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
