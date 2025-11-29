'use client';

import ServiceCard from '@/app/(public)/servicos/_components/serviceCard';
import { CategoryFilter } from '@/components/CategoryFilter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { useSmartNavigation } from '@/hooks/use-navigation';
import { useServices } from '@/hooks/use-services';
import { Plus } from 'lucide-react';
import { useState } from 'react';

export default function ServiceGrid() {
    const { user } = useAuth();
    const { services, loading, error, refetch } = useServices();
    const { handleNavigation, navigateTo } = useSmartNavigation();
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

    const isAdmin = user?.role === 'ADMIN';

    // Estado de loading
    if (loading) {
        return (
            <div>
                {/* Skeleton do cabeçalho */}
                <div className="mb-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-2">
                            <div className="h-8 w-48 animate-pulse rounded bg-gray-200"></div>
                            <div className="h-4 w-64 animate-pulse rounded bg-gray-200"></div>
                        </div>
                        <div className="h-10 w-32 animate-pulse rounded bg-gray-200"></div>
                    </div>
                </div>

                {/* Skeleton do grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="h-96 animate-pulse rounded-xl bg-gray-200"></div>
                    ))}
                </div>
            </div>
        );
    }

    // Estado de erro
    if (error) {
        return (
            <div>
                <div className="mb-8">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                                Serviços de Assistência
                            </h1>
                            <p className="mt-1 text-gray-600">
                                {isAdmin
                                    ? 'Gerencie os serviços disponíveis para agendamento'
                                    : 'Serviços disponíveis para agendamento'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
                    <h2 className="mb-2 font-semibold text-red-800">Erro ao carregar serviços</h2>
                    <p className="mb-4 text-red-600">{error}</p>
                    <button
                        onClick={() => refetch()}
                        className="rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700"
                    >
                        Tentar novamente
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="mb-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            Serviços de Assistência
                        </h1>
                        <p className="mt-1 text-gray-600">
                            {isAdmin
                                ? 'Gerencie os serviços disponíveis para agendamento'
                                : 'Serviços disponíveis para agendamento'}
                        </p>
                    </div>

                    {/* Botão Novo Serviço */}
                    {isAdmin && (
                        <Button
                            onClick={() => navigateTo('/cadastro-servico')}
                            className="cursor-pointer inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-white transition-colors hover:bg-hover sm:w-auto"
                        >
                            <Plus className="h-4 w-4" />
                            Novo Serviço
                        </Button>
                    )}
                </div>
            </div>

            <CategoryFilter
                selectedCategoryId={selectedCategoryId}
                setSelectedCategoryId={setSelectedCategoryId}
            />
            {services.length === 0 ? (
                <div className="py-12 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-200">
                        <Plus className="h-6 w-6 text-gray-400" />
                    </div>
                    <h3 className="mb-2 text-lg font-medium text-gray-900">
                        Nenhum serviço cadastrado
                    </h3>
                    {isAdmin && (
                        <>
                            <p className="mb-4 text-gray-500">
                                Comece criando seu primeiro serviço de assistência
                            </p>
                            <Button
                                onClick={() => navigateTo('/cadastro-servico')}
                                className="inline-flex items-center gap-2 rounded-lg bg-[var(--primary-color)] px-4 py-2 text-white transition-colors hover:bg-[var(--primary-dark-color)]"
                            >
                                <Plus className="h-4 w-4" />
                                Criar Primeiro Serviço
                            </Button>
                        </>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {services
                        .filter(
                            (service) =>
                                !selectedCategoryId ||
                                (service.categories &&
                                    service.categories.some((cat) => cat.id === selectedCategoryId))
                        )
                        .map((service) => (
                            <ServiceCard
                                key={service.id}
                                service={service}
                                onUpdate={() => refetch()}
                            />
                        ))}
                </div>
            )}
        </div>
    );
}
