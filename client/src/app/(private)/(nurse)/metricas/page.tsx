'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AlertCircle } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { toast } from 'sonner';

interface RatingMetrics {
    period: {
        startDate: string;
        endDate: string;
    };
    summary: {
        totalRatings: number;
        averageScore: number;
        maxScore: number;
        minScore: number;
    };
    dailyBreakdown: Array<{
        date: string;
        count: number;
        averageScore: number;
        ratings: Array<{
            id: string;
            score: number;
            comment: string;
            createdAt: string;
            patientName: string;
            patientId: string;
        }>;
    }>;
}

interface ActivityMetrics {
    period: { startDate: string; endDate: string };
    totalMinutes: number;
    totalAppointments: number;
    appointmentsByService: Array<{ serviceId: string; serviceTitle: string; count: number }>;
    dailyBreakdown: Array<{ date: string; totalMinutes: number; appointmentsCount: number }>;
}

export default function RatingReportPage() {
    const { user } = useAuth();
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [metrics, setMetrics] = useState<RatingMetrics | null>(null);
    const [activityMetrics, setActivityMetrics] = useState<ActivityMetrics | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const parseLocalDate = (dateString: string): Date => {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day);
    };

    const handleGenerateReport = useCallback(async () => {
        if (!user?.sub) {
            toast.error('Usuário não identificado');
            return;
        }

        setIsLoading(true);
        setHasSearched(true);

        try {
            const params: { startDate?: string; endDate?: string } = {};
            if (startDate && endDate) {
                params.startDate = startDate;
                params.endDate = endDate;
            }

            const response = await api.get<RatingMetrics>(`/metrics/rating/nurse/${user.sub}`, {
                params,
            });

            setMetrics(response.data);

            try {
                const actResp = await api.get<ActivityMetrics>(
                    `/metrics/activities/nurse/${user.sub}`,
                    {
                        params,
                    }
                );

                if ((actResp.data.totalAppointments ?? 0) === 0) {
                    setActivityMetrics(null);
                } else {
                    setActivityMetrics(actResp.data);
                }
            } catch (err) {
                console.error('Erro ao buscar métricas de atividade', err);
                toast.error('Erro ao carregar métricas de atividades.');
                setActivityMetrics(null);
            }

            if (response.data.summary.totalRatings === 0) {
                toast.info('Nenhuma avaliação encontrada no período selecionado');
            }
        } catch (error) {
            console.error('Erro ao buscar métricas:', error);
            const err = asAxiosError(error);
            if (err.response?.status === 400) {
                toast.error('Por favor, selecione um período válido');
            } else {
                toast.error('Erro ao carregar métricas. Tente novamente.');
            }
            setMetrics(null);
        } finally {
            setIsLoading(false);
        }
    }, [user?.sub, startDate, endDate]);

    useEffect(() => {
        if (user?.sub) {
            handleGenerateReport();
        }
    }, [user?.sub, handleGenerateReport]);

    const chartData =
        metrics?.dailyBreakdown.map((day) => ({
            date: format(parseLocalDate(day.date), 'dd/MM', { locale: ptBR }),
            fullDate: day.date,
            score: Number(day.averageScore.toFixed(1)),
        })) || [];

    const countChartData =
        metrics?.dailyBreakdown.map((day) => ({
            date: format(parseLocalDate(day.date), 'dd/MM', { locale: ptBR }),
            fullDate: day.date,
            count: day.count,
        })) || [];

    const hoursChartData =
        activityMetrics?.dailyBreakdown.map((d) => ({
            date: format(parseLocalDate(d.date), 'dd/MM', { locale: ptBR }),
            totalHours: +(d.totalMinutes / 60).toFixed(2),
            totalMinutes: d.totalMinutes,
        })) || [];

    const pieData =
        activityMetrics?.appointmentsByService.map((s) => ({
            name: s.serviceTitle,
            value: s.count,
        })) || [];

    const COLORS = [
        'var(--chart-1)',
        'var(--chart-2)',
        'var(--chart-3)',
        'var(--chart-4)',
        'var(--chart-5)',
    ];

    const pieColors = pieData?.length === 1 ? ['#d3a9e7'] : COLORS;

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Seleção de Período */}
            <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-xl font-semibold text-gray-900">Filtrar por Período</h2>
                <p className="mb-4 text-sm text-gray-600">
                    Selecione um intervalo de datas para filtrar as métricas (opcional)
                </p>

                <div className="flex flex-wrap items-end gap-4">
                    <div className="flex-1 space-y-2" style={{ minWidth: '200px' }}>
                        <Label htmlFor="startDate">Data de Início</Label>
                        <Input
                            id="startDate"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            max={endDate || undefined}
                        />
                    </div>

                    <div className="flex-1 space-y-2" style={{ minWidth: '200px' }}>
                        <Label htmlFor="endDate">Data de Fim</Label>
                        <Input
                            id="endDate"
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            min={startDate || undefined}
                        />
                    </div>

                    <Button
                        onClick={handleGenerateReport}
                        disabled={isLoading}
                        className="bg-[var(--primary-color)] hover:bg-[var(--hover-color)]"
                    >
                        {isLoading ? 'Gerando...' : 'Gerar Relatório'}
                    </Button>
                </div>
            </div>

            {/* Estado Vazio - Nenhuma métrica encontrada */}
            {hasSearched && metrics && metrics.summary.totalRatings === 0 && (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-16">
                    <AlertCircle className="mb-4 h-16 w-16 text-gray-400" />
                    <h3 className="mb-2 text-lg font-semibold text-gray-900">
                        Nenhuma avaliação encontrada
                    </h3>
                    <p className="text-center text-sm text-gray-600">
                        Não há avaliações registradas no período selecionado.
                        <br />
                        Tente selecionar um intervalo de datas diferente.
                    </p>
                </div>
            )}

            {/* Métricas */}
            {/* Se houver métricas de atividade E avaliações, mostrar primeiro */}
            {activityMetrics && metrics && metrics.summary.totalRatings > 0 && (
                <>
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Relatório de Métricas de Trabalho
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Visualize suas horas trabalhadas e consultas realizadas por serviço
                        </p>
                    </div>

                    {/* Cards resumo atividade */}
                    <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-600">Total de Horas Trabalhadas</p>
                            <p className="mt-2 text-4xl font-bold text-[var(--primary-dark-color)]">
                                {((activityMetrics.totalMinutes ?? 0) / 60).toFixed(1)}h
                            </p>
                            <p className="mt-1 text-xs text-gray-500">no período selecionado</p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-600">Total de Consultas</p>
                            <p className="mt-2 text-4xl font-bold text-gray-900">
                                {activityMetrics.totalAppointments}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">consultas realizadas</p>
                        </div>
                    </div>

                    {/* Gráfico Horas Trabalhadas */}
                    <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Horas Trabalhadas ao Longo do Tempo
                            </h3>
                            <p className="text-sm text-gray-600">
                                Acompanhe sua carga horária diária no período
                            </p>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={hoursChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="date"
                                    stroke="#6c5d72"
                                    style={{ fontSize: '12px' }}
                                />
                                <YAxis stroke="#6c5d72" style={{ fontSize: '12px' }} />
                                <Tooltip />
                                <Line
                                    type="monotone"
                                    dataKey="totalHours"
                                    stroke="var(--primary-color)"
                                    strokeWidth={3}
                                    dot={{ r: 5 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Pie e Barra por Serviço */}
                    <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Consultas por Tipo de Serviço
                            </h3>
                            <p className="text-sm text-gray-600">
                                Distribuição das consultas realizadas
                            </p>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={80}
                                        label
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={pieColors[index % pieColors.length]}
                                            />
                                        ))}
                                    </Pie>
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Quantidade por Serviço
                            </h3>
                            <p className="text-sm text-gray-600">
                                Número de consultas realizadas por tipo
                            </p>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart
                                    data={activityMetrics.appointmentsByService.map((s) => ({
                                        name: s.serviceTitle,
                                        count: s.count,
                                    }))}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis
                                        dataKey="name"
                                        stroke="#6c5d72"
                                        style={{ fontSize: '12px' }}
                                    />
                                    <YAxis stroke="#6c5d72" style={{ fontSize: '12px' }} />
                                    <Tooltip />
                                    <Bar
                                        dataKey="count"
                                        fill="var(--primary-color)"
                                        radius={[8, 8, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </>
            )}

            {metrics && metrics.summary.totalRatings > 0 && (
                <>
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">
                            Relatório de Avaliações
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Visualize suas estatísticas de desempenho e avaliações recebidas
                        </p>
                    </div>

                    {/* Cards de Resumo */}
                    <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-600">Média Geral</p>
                            <p className="mt-2 text-4xl font-bold text-[var(--primary-dark-color)]">
                                {metrics.summary.averageScore.toFixed(1)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">de 5.0 estrelas</p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-600">Total de Avaliações</p>
                            <p className="mt-2 text-4xl font-bold text-gray-900">
                                {metrics.summary.totalRatings}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">no período selecionado</p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-600">Nota Máxima</p>
                            <p className="mt-2 text-4xl font-bold text-green-600">
                                {metrics.summary.maxScore.toFixed(1)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">maior avaliação</p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                            <p className="text-sm text-gray-600">Nota Mínima</p>
                            <p className="mt-2 text-4xl font-bold text-orange-600">
                                {metrics.summary.minScore.toFixed(1)}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">menor avaliação</p>
                        </div>
                    </div>

                    {/* Gráfico de Evolução de Notas */}
                    <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Evolução da Média de Notas
                            </h3>
                            <p className="text-sm text-gray-600">
                                Acompanhe a tendência de suas avaliações ao longo do tempo
                            </p>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="date"
                                    stroke="#6c5d72"
                                    style={{ fontSize: '12px' }}
                                />
                                <YAxis
                                    domain={[0, 5]}
                                    stroke="#6c5d72"
                                    style={{ fontSize: '12px' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#fff',
                                        border: '1px solid #d7d7d7',
                                        borderRadius: '8px',
                                    }}
                                    labelStyle={{ color: '#403a42', fontWeight: 'bold' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="score"
                                    stroke="var(--primary-color)"
                                    strokeWidth={3}
                                    dot={{ fill: 'var(--primary-color)', r: 5 }}
                                    activeDot={{ r: 7 }}
                                    name="Média de Notas"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Gráfico de Número de Avaliações */}
                    <div className="mb-8 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="mb-6">
                            <h3 className="text-lg font-semibold text-gray-900">
                                Número de Avaliações por Período
                            </h3>
                            <p className="text-sm text-gray-600">
                                Quantidade de avaliações recebidas ao longo do tempo
                            </p>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={countChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="date"
                                    stroke="#6c5d72"
                                    style={{ fontSize: '12px' }}
                                />
                                <YAxis stroke="#6c5d72" style={{ fontSize: '12px' }} />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#fff',
                                        border: '1px solid #d7d7d7',
                                        borderRadius: '8px',
                                    }}
                                    labelStyle={{ color: '#403a42', fontWeight: 'bold' }}
                                />
                                <Bar
                                    dataKey="count"
                                    fill="var(--primary-color)"
                                    radius={[8, 8, 0, 0]}
                                    name="Avaliações"
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </>
            )}
        </div>
    );
}
