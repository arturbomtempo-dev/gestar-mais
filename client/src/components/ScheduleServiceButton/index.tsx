'use client';

import { Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { buildSchedulingUrl } from '@/lib/scheduling';

interface ScheduleServiceButtonProps {
    serviceId: string;
    serviceName: string;
    className?: string;
}

export function ScheduleServiceButton({
    serviceId,
    serviceName,
    className = '',
}: ScheduleServiceButtonProps) {
    const router = useRouter();

    const handleScheduleClick = () => {
        router.push(buildSchedulingUrl({ serviceId }));
    };

    return (
        <button
            type="button"
            onClick={handleScheduleClick}
            aria-label={`Agendar consulta de ${serviceName}`}
            className={`w-full bg-[var(--primary-color)] text-white px-6 py-3 rounded-lg font-medium hover:bg-[var(--primary-dark-color)] transition-colors flex items-center justify-center gap-2 ${className}`}
        >
            <Calendar className="h-5 w-5" />
            Agendar Consulta
        </button>
    );
}
