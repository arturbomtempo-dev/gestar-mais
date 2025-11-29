'use client';

import CategoryGrid from '@/app/(private)/(admin)/categorias/_components/categoryGrid';
import CategoryModal from '@/app/(private)/(admin)/categorias/_components/categoryModal';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { useEffect, useState } from 'react';

interface Category {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
    _count?: {
        categoryServices: number;
    };
}

export default function CategoriasPage() {
    const { user, loading } = useAuth();
    const [categories, setCategories] = useState<Category[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data || []);
            setError(null);
        } catch (error: any) {
            console.error('Erro ao carregar categorias:', error);
            setError('Erro ao carregar categorias');
        }
    };

    useEffect(() => {
        let mounted = true;

        if (loading) {
            return () => {
                mounted = false;
            };
        }

        (async () => {
            if (!mounted) return;
            await fetchCategories();
        })();

        return () => {
            mounted = false;
        };
    }, [loading]);

    const handleCreateSuccess = async () => {
        try {
            await fetchCategories();
        } catch (e) {
            console.error(e);
        }
    };

    const handleEditSuccess = async () => {
        try {
            await fetchCategories();
        } catch (e) {
            console.error(e);
        }
    };

    const handleDeleteSuccess = async () => {
        try {
            await fetchCategories();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pt-16 pl-0 sm:pt-0">
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                                    Categorias
                                </h1>
                                <p className="mt-1 text-gray-600">
                                    Cadastre e gerencie as categorias de serviços disponíveis
                                </p>
                            </div>
                            <CategoryModal onSuccess={handleCreateSuccess} />
                        </div>
                    </div>

                    <CategoryGrid
                        categories={categories}
                        loading={loading}
                        error={error}
                        onEditSuccess={handleEditSuccess}
                        onDeleteSuccess={handleDeleteSuccess}
                    />
                </div>
            </div>
        </div>
    );
}
