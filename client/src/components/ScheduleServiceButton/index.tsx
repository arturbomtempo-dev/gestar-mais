'use client';

import { Calendar } from 'lucide-react';

interface ScheduleServiceButtonProps {
    serviceId: string;
    serviceName: string;
    className?: string;
}

export default function ScheduleServiceButton({
    serviceId,
    serviceName,
    className = '',
}: ScheduleServiceButtonProps) {
    const handleScheduleClick = () => {
        // TODO: Implementar lógica de agendamento
        console.log(`Agendar serviço: ${serviceName} (ID: ${serviceId})`);
    };

    return (
        <button
            onClick={handleScheduleClick}
            className={`w-full bg-[var(--primary-color)] text-white px-6 py-3 rounded-lg font-medium hover:bg-[var(--primary-dark-color)] transition-colors flex items-center justify-center gap-2 ${className}`}
        >
            <Calendar className="h-5 w-5" />
            Agendar Consulta
        </button>
    );
}
