'use client';

import { IEvent as IEventBase } from '@/components/calendar_components/interfaces';
import { AuthContext } from '@/contexts/AuthContext';
import { api } from '@/lib/axios';
import { parseUTCDateAsLocal } from '@/utils/dateUtils';
import type { AxiosError } from 'axios';
import { setHours, setMinutes } from 'date-fns';
import { useContext, useEffect, useState } from 'react';

interface IEvent extends IEventBase {
    status?: string;
}

interface Appointment {
    id: string;
    nurseId: string;
    patientId: string;
    serviceId: string;
    date: string;
    startTime: string;
    endTime: string;
    status: 'SCHEDULED' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
    observation: string | null;
    cancellationReason: string | null;
    createdAt: string;
    updatedAt: string;
    isFollowUp?: boolean;
    originAppointmentId?: string;
}

interface AppointmentResponse {
    total: number;
    appointments: Appointment[];
}

interface Service {
    id: string;
    title: string;
    description: string;
    duration: number;
}

interface Nurse {
    id: string;
    name: string;
    imageUrl: string | null;
}

export function useAppointments() {
    const [appointments, setAppointments] = useState<IEvent[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const authContext = useContext(AuthContext);
    if (!authContext) {
        throw new Error('useAppointments must be used within an AuthProvider');
    }
    const { user } = authContext;

    useEffect(() => {
        async function loadAppointments() {
            if (!user?.sub) return;

            setIsLoading(true);
            setError(null);

            try {
                let appointments: Appointment[] = [];

                const isNurse = user.role === 'ENFERMEIRA' || user.role === 'NURSE';
                const endpoint = isNurse
                    ? `/appointments/nurse/${user.sub}`
                    : `/appointments/patient/${user.sub}`;

                try {
                    const response = await api.get<AppointmentResponse>(endpoint);
                    appointments = response.data.appointments;
                } catch (err: unknown) {
                    const error = err as AxiosError | unknown;
                    if ((error as AxiosError)?.response?.status === 403) {
                        appointments = [];
                    } else {
                        console.error('Erro ao carregar consultas:', error);
                        throw error;
                    }
                }

                const appointmentsWithDetails = await Promise.all(
                    appointments.map(async (appointment) => {
                        const servicePromise = api.get<Service>(
                            `/services/${appointment.serviceId}`
                        );
                        const nursePromise = api.get<Nurse>(`/users/${appointment.nurseId}`);
                        const patientPromise = isNurse
                            ? api.get<Nurse>(`/users/${appointment.patientId}`)
                            : Promise.resolve(null);

                        const [serviceResponse, nurseResponse, patientResponse] = await Promise.all(
                            [servicePromise, nursePromise, patientPromise]
                        );

                        const service = serviceResponse.data;
                        const nurse = nurseResponse.data;
                        const patient = patientResponse?.data || null;

                        const localDate = parseUTCDateAsLocal(appointment.date);

                        const [hours, minutes] = appointment.startTime.split(':').map(Number);
                        const startDate = setMinutes(setHours(localDate, hours), minutes);
                        const endDate = new Date(startDate);
                        endDate.setMinutes(endDate.getMinutes() + service.duration);

                        let effectiveStatus = appointment.status;
                        const now = new Date();

                        if (endDate <= now && appointment.status !== 'CANCELLED') {
                            effectiveStatus = 'COMPLETED';
                        } else if (appointment.status === 'COMPLETED' && endDate > now) {
                            effectiveStatus = 'SCHEDULED';
                        }

                        let eventColor: 'blue' | 'red' | 'green' | 'yellow' = 'yellow';
                        switch (effectiveStatus) {
                            case 'SCHEDULED':
                                eventColor = 'yellow';
                                break;
                            case 'CONFIRMED':
                                eventColor = 'green';
                                break;
                            case 'CANCELLED':
                                eventColor = 'red';
                                break;
                            case 'COMPLETED':
                                eventColor = 'blue';
                                break;
                            default:
                                eventColor = 'yellow';
                        }

                        const eventUser = isNurse
                            ? {
                                  id: patient?.id.toString() ?? appointment.patientId,
                                  name: patient?.name ?? 'Paciente',
                                  picturePath: patient?.imageUrl ?? null,
                              }
                            : {
                                  id: nurse.id.toString(),
                                  name: nurse.name,
                                  picturePath: nurse.imageUrl,
                              };

                        const titleTargetName = isNurse ? eventUser.name : nurse.name;
                        const titlePrefix = appointment.isFollowUp ? 'Retorno' : service.title;

                        const event: IEvent & { status?: string } = {
                            id: appointment.id.toString(),
                            title: `${titlePrefix} com ${titleTargetName}`,
                            observation: appointment.observation || '',
                            nurse: nurse.name,
                            service: service.title,
                            startDate: startDate.toISOString(),
                            endDate: endDate.toISOString(),
                            color: eventColor,
                            user: eventUser,
                            status: effectiveStatus,
                            isFollowUp: appointment.isFollowUp,
                            originAppointmentId: appointment.originAppointmentId,
                        };

                        return event;
                    })
                );

                setAppointments(appointmentsWithDetails);
            } catch (err) {
                console.error('Erro ao carregar consultas:', err);
                setError('Erro ao carregar consultas. Tente novamente mais tarde.');
            } finally {
                setIsLoading(false);
            }
        }

        loadAppointments();
    }, [user?.sub, user?.role]);

    const cancelAppointment = async (
        appointmentId: string | number,
        cancellationReason: string
    ) => {
        setIsLoading(true);
        setError(null);
        try {
            let alreadyCancelled = false;
            setAppointments((currentAppointments) =>
                currentAppointments.map((appointment) => {
                    if (appointment.id === appointmentId) {
                        if (appointment.status === 'CANCELLED') {
                            alreadyCancelled = true;
                        }
                        return {
                            ...appointment,
                            status: 'CANCELLED',
                            color: 'red',
                        };
                    }
                    return appointment;
                })
            );

            if (alreadyCancelled) {
                return true;
            }

            await api.delete(`/appointments/${appointmentId.toString()}`, {
                headers: {
                    'Content-Type': 'application/json',
                },
                data: {
                    cancellationReason,
                },
            });

            return true;
        } catch (err) {
            console.error('Erro ao cancelar consulta:', err);
            setError('Erro ao cancelar consulta. Tente novamente mais tarde.');
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        appointments,
        isLoading,
        error,
        cancelAppointment,
    };
}
