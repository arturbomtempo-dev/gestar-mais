'use client';

import { AppointmentCard } from '@/components/monthly-report/AppointmentCard';
import { EmptyState } from '@/components/monthly-report/EmptyState';
import { MonthSelector } from '@/components/monthly-report/MonthSelector';
import { PrintButton } from '@/components/monthly-report/PrintButton';
import { YearSelector } from '@/components/monthly-report/YearSelector';
import { useAuth } from '@/hooks/use-auth';
import { MonthlyReportData } from '@/interfaces/monthly-report/monthly-report.types';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function MonthlyReportPage() {
    const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
    const [reportData, setReportData] = useState<MonthlyReportData | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const { user } = useAuth();

    const fetchReportData = useCallback(async () => {
        if (!user?.sub) {
            console.log('❌ Usuário não autenticado');
            return;
        }

        setLoading(true);
        try {
            const nurseId = user.sub;
            
            console.log('📊 Buscando relatório:', {
                nurseId,
                month: selectedMonth,
                year: selectedYear,
                url: `/appointments/nurse/${nurseId}/monthly-report?month=${selectedMonth}&year=${selectedYear}`
            });

            const response = await api.get(
                `/appointments/nurse/${nurseId}/monthly-report?month=${selectedMonth}&year=${selectedYear}`
            );

            console.log('✅ Relatório recebido:', response.data);
            setReportData(response.data);
        } catch (error: unknown) {
            const err = asAxiosError(error);
            console.error('❌ Erro ao buscar relatório:', error);
            console.error('Detalhes do erro:', {
                status: err.response?.status,
                data: err.response?.data,
                message: err.message
            });
            
            if (err.response?.status === 403) {
                toast.error('Você não tem permissão para acessar este relatório');
            } else if (err.response?.status === 404) {
                toast.error('Enfermeira não encontrada');
            } else {
                toast.error('Erro ao carregar relatório. Tente novamente.');
            }
            
            setReportData(null);
        } finally {
            setLoading(false);
        }
    }, [user?.sub, selectedMonth, selectedYear]);

    useEffect(() => {
        if (user?.sub) {
            fetchReportData();
        }
    }, [selectedMonth, selectedYear, user?.sub, fetchReportData]);

    const groupedByDate =
        reportData?.appointments.reduce(
            (acc, appointment) => {
                const dateKey = appointment.date;
                if (!acc[dateKey]) {
                    acc[dateKey] = [];
                }
                acc[dateKey].push(appointment);
                return acc;
            },
            {} as Record<string, typeof reportData.appointments>
        ) || {};

    const sortedDates = Object.keys(groupedByDate).sort();
    const hasAppointments = reportData && reportData.appointments.length > 0;

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-5">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--primary-dark-color)]">
                            Relatório Mensal
                        </h1>

                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3">
                                <MonthSelector
                                    selectedMonth={selectedMonth}
                                    selectedYear={selectedYear}
                                    onMonthChange={setSelectedMonth}
                                />
                                <YearSelector
                                    selectedYear={selectedYear}
                                    onYearChange={setSelectedYear}
                                />
                            </div>

                            <PrintButton
                                reportData={reportData}
                                disabled={!hasAppointments || loading}
                            />
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="bg-white rounded-lg shadow-sm p-6 lg:p-8">
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--accent-color)]" />
                        </div>
                    ) : hasAppointments ? (
                        <div className="relative">
                            {/* Vertical Timeline Line */}
                            <div className="absolute left-[7px] top-0 bottom-0 w-0.5 bg-[var(--accent-color)] hidden sm:block" />

                            {/* Appointments Timeline */}
                            <div className="space-y-8">
                                {sortedDates.map((dateKey) => {
                                    const appointments = groupedByDate[dateKey];

                                    return (
                                        <div key={dateKey}>
                                            {appointments.map((appointment, index) => (
                                                <div
                                                    key={appointment.id}
                                                    className="mb-6 last:mb-0"
                                                >
                                                    <AppointmentCard
                                                        appointment={appointment}
                                                        showDate={index === 0}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <EmptyState month={selectedMonth} year={selectedYear} />
                    )}
                </div>
            </div>
        </div>
    );
}
