'use client';

import { AppointmentData } from '@/interfaces/monthly-report/monthly-report.types';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface AppointmentCardProps {
    appointment: AppointmentData;
    showDate: boolean;
}

export function AppointmentCard({ appointment, showDate }: AppointmentCardProps) {
    const formattedValue = new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(appointment.serviceValue);

    return (
        <div className="relative">
            {showDate && (
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-4 h-4 bg-[var(--primary-dark-color)] rounded-full border-4 border-white shadow-md z-10" />
                    <h3 className="text-lg font-bold text-[var(--primary-dark-color)]">
                        {format(new Date(appointment.date), 'dd/MM/yyyy', { locale: ptBR })}
                    </h3>
                </div>
            )}
            <div className="sm:ml-8 bg-white rounded-xl shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Paciente</p>
                        <p className="font-semibold text-gray-900">{appointment.patientName}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Serviço</p>
                        <p className="font-semibold text-gray-900">{appointment.serviceName}</p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Horário</p>
                        <p className="font-semibold text-gray-900">
                            {appointment.startTime} - {appointment.endTime}
                        </p>
                    </div>
                    <div>
                        <p className="text-sm text-gray-500 mb-1">Valor</p>
                        <p className="font-semibold text-purple-600">{formattedValue}</p>
                    </div>
                </div>
                {appointment.observation && (
                    <div className="border-t pt-4 mt-4">
                        <p className="text-sm text-gray-500 mb-1">Observações</p>
                        <p className="text-gray-700 break-words whitespace-pre-wrap">
                            {appointment.observation}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
