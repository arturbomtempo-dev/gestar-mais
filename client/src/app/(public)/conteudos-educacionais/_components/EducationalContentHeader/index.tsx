'use client';

import EducationalContentRegistrationModal from '@/app/(public)/conteudos-educacionais/_components/createEducationalContentModal';
import { useAuth } from '@/hooks/use-auth';
import { Search } from 'lucide-react';

type EducationalContentHeaderProps = {
    searchQuery?: string;
    setSearchQuery?: (v: string) => void;
    showCreateButton?: boolean;
};

export function EducationalContentHeader({
    searchQuery,
    setSearchQuery,
    showCreateButton = true,
}: EducationalContentHeaderProps) {
    const { user } = useAuth();
    const canManage = user?.role === 'ADMIN' || user?.role === 'NURSE';

    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                    Conteúdos Educacionais
                </h1>
                <p className="mt-1 text-gray-600">
                    {canManage
                        ? 'Gerencie os conteúdos educacionais disponíveis'
                        : 'Conteúdos educacionais disponíveis'}
                </p>
            </div>

            <div className="flex flex-col gap-3 w-full sm:flex-row sm:items-center lg:w-auto">
                {/* Campo de busca */}
                <div className="relative flex items-center rounded-lg border border-gray-300 w-full sm:flex-1 lg:flex-initial lg:w-64 xl:w-80">
                    <Search className="absolute left-3 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        value={searchQuery || ''}
                        onChange={(e) => setSearchQuery?.(e.target.value)}
                        className="w-full rounded-lg py-2 pr-4 pl-10 outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                        placeholder="Pesquisar conteúdos..."
                    />
                </div>

                {/* Botão de criar */}
                {showCreateButton && (
                    <div className="flex-shrink-0 w-full sm:w-auto">
                        <EducationalContentRegistrationModal
                            onSuccess={() => {
                                window.dispatchEvent(new CustomEvent('educationalContentCreated'));
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
