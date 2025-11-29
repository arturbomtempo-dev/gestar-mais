'use client';

import { useAuth } from '@/hooks/use-auth';
import { useAllNurses, useNurses } from '@/hooks/use-user-data';
import { useMemo } from 'react';
import { NurseCard } from '../NurseCard';

export function NursesGrid() {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    const { data: allNurses = [], isLoading: loadingAll } = useAllNurses();
    const { data: approvedNurses = [], isLoading: loadingApproved } = useNurses();

    const nurses = useMemo(() => {
        if (isAdmin) {
            return allNurses;
        }

        return approvedNurses.filter((nurse) => nurse.status === 'APPROVED');
    }, [isAdmin, allNurses, approvedNurses]);

    const loading = isAdmin ? loadingAll : loadingApproved;

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            {isAdmin ? 'Gerenciar Enfermeiras' : 'Nossa equipe'}
                        </h1>
                        <p className="mt-1 text-gray-600">
                            {isAdmin
                                ? 'Aprove ou rejeite enfermeiras cadastradas'
                                : 'Conheça nossa equipe de enfermeiras obstétricas'}
                        </p>
                    </div>
                </div>
            </div>

            {nurses.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-gray-500">
                        {isAdmin
                            ? 'Nenhuma enfermeira cadastrada ainda.'
                            : 'Nenhuma enfermeira disponível no momento.'}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {nurses.map((nurse) => (
                        <NurseCard key={nurse.id} nurse={nurse} isAdminView={isAdmin} />
                    ))}
                </div>
            )}
        </div>
    );
}
