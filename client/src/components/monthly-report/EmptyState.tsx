'use client';

import { MONTHS } from '@/interfaces/monthly-report/monthly-report.types';
import { CalendarX2Icon } from 'lucide-react';

interface EmptyStateProps {
    month: number;
    year: number;
}

export function EmptyState({ month, year }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="bg-purple-50 p-6 rounded-full mb-6">
                <CalendarX2Icon className="h-16 w-16 text-[var(--accent-color)]" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2 text-center">
                Nenhuma consulta encontrada
            </h3>
            <p className="text-gray-600 text-center max-w-md">
                Não foram realizadas consultas no mês de{' '}
                <span className="font-semibold">{MONTHS[month - 1]}</span> de{' '}
                <span className="font-semibold">{year}</span>
            </p>
        </div>
    );
}
