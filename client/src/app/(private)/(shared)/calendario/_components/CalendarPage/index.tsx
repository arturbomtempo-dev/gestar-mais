'use client';

import { Calendar as CalendarClient } from '@/components/Calendar';
import { CalendarProvider } from '@/components/Calendar/CalendarContext';
import { CalendarSkeleton } from '@/components/Calendar/CalendarSkeleton';
import { useAppointments } from '@/hooks/use-appointments';
import React from 'react';

export function CalendarPage() {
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
