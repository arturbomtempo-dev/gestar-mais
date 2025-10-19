'use client';

import { Button } from '@/components/ui/button';
import { api } from '@/lib/axios';
import { useEffect, useState } from 'react';

interface Category {
    id: string;
    title: string;
}

type CategoryFilterProps = {
    selectedCategoryId?: string | null;
    setSelectedCategoryId?: (id: string | null) => void;
};

export function CategoryFilter({ selectedCategoryId, setSelectedCategoryId }: CategoryFilterProps) {
    const [categories, setCategories] = useState<Category[] | null>(null);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await api.get('/categories');
                if (mounted) setCategories(res.data || []);
            } catch (err) {
                console.error('Erro ao buscar categorias:', err);
                if (mounted) setCategories([]);
            }
        })();

        return () => {
            mounted = false;
        };
    }, []);

    return (
        <div className="my-5">
            <div
                className="scrollbar-primary w-full overflow-x-auto"
                style={{ WebkitOverflowScrolling: 'touch' }}
            >
                <div className="inline-flex gap-2 px-1 py-2 whitespace-nowrap">
                    {categories && categories.length > 0 && (
                        <Button
                            onClick={() => setSelectedCategoryId?.(null)}
                            className={`flex-none cursor-pointer active:scale-95 hover:text-white hover:border-transparent rounded-md border-[1px] px-3 py-1 font-bold ${
                                selectedCategoryId == null
                                    ? 'bg-primary text-white border-primary'
                                    : 'bg-button-light text-primary-dark border-primary-dark'
                            }`}
                        >
                            Todos
                        </Button>
                    )}
                    {categories &&
                        categories.length > 0 &&
                        categories.map((c: Category) => (
                            <Button
                                key={c.id}
                                onClick={() => setSelectedCategoryId?.(c.id)}
                                className={`flex-none cursor-pointer active:scale-95  hover:border-transparent hover:bg-primary-light rounded-md border-[1px] px-3 py-1 font-bold ${
                                    selectedCategoryId === c.id
                                        ? 'bg-primary text-white border-primary'
                                        : 'bg-button-light text-primary-dark border-primary-dark'
                                }`}
                            >
                                {c.title}
                            </Button>
                        ))}
                </div>
            </div>
        </div>
    );
}
