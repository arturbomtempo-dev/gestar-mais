'use client';

import { Calendar as CalendarClient } from '@/components/calendar_components/calendar-client';
import { CalendarProvider } from '@/components/calendar_components/calendar-context';
import { CalendarSkeleton } from '@/components/calendar_components/calendar-skeleton';
import { useAppointments } from '@/hooks/useAppointments';
import React from 'react';

export default function CalendarPage() {
    const { appointments, isLoading, error } = useAppointments();

    if (isLoading) {
        return <CalendarSkeleton />;
    }

    if (error) {
        return <div className="p-4">Erro ao carregar consultas: {error}</div>;
    }

    return (
        <CalendarProvider users={[]} events={appointments} view="month">
            <CalendarClient />
        </CalendarProvider>
    );
}
