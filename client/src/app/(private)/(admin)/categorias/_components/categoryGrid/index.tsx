'use client';

import CategoryCard from '@/app/(private)/(admin)/categorias/_components/categoryCard';
import { Loader2, Plus } from 'lucide-react';

interface Category {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
    _count?: {
        categoryServices: number;
    };
}

interface CategoryGridProps {
    categories: Category[] | null;
    loading?: boolean;
    error?: string | null;
    onEditSuccess?: () => void;
    onDeleteSuccess?: () => void;
}

export default function CategoryGrid({
    categories,
    loading = false,
    error,
    onEditSuccess,
    onDeleteSuccess,
}: CategoryGridProps) {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <Loader2 className="text-primary mx-auto mb-4 h-8 w-8 animate-spin" />
                    <p className="text-gray-600">Carregando categorias...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return <div className="mt-6 text-center text-sm text-red-500">{error}</div>;
    }

    if (!categories || categories.length === 0) {
        return (
            <div className="py-12 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                    <Plus className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="mb-2 text-lg font-medium text-gray-900">
                    Nenhuma categoria encontrada
                </h3>
                <p className="mb-6 text-gray-600">
                    Comece criando sua primeira categoria de serviços
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => (
                <CategoryCard
                    key={category.id}
                    category={category}
                    onEditSuccess={onEditSuccess}
                    onDeleteSuccess={onDeleteSuccess}
                />
            ))}
        </div>
    );
}
