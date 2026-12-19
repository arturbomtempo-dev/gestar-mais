'use client';

import { format, set } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { buildSchedulingUrl, isDateSchedulable } from '@/lib/scheduling';

interface TimeSlotProps {
    date: Date;
    hour: number;
    minute: number;
}

export function TimeSlot({ date, hour, minute }: TimeSlotProps) {
    const router = useRouter();
    const { user } = useAuth();

    const slotDate = set(date, { hours: hour, minutes: minute, seconds: 0, milliseconds: 0 });
    const canSchedule = user?.role === 'PATIENT' && isDateSchedulable(slotDate, user.role);

    if (!canSchedule) {
        return null;
    }

    const handleClick = () => {
        router.push(buildSchedulingUrl({ date: slotDate, time: format(slotDate, 'HH:mm') }));
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label={`Agendar consulta em ${format(slotDate, "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}`}
            className="absolute inset-0 cursor-pointer transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
        />
    );
}
