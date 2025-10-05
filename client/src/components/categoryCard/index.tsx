'use client'

import { LuTags } from 'react-icons/lu'
import { FaRegEdit, FaRegTrashAlt } from 'react-icons/fa'
import { Button } from '@/components/ui/button'

interface Category {
    id: string
    title: string
    createdAt: string
    updatedAt: string
    _count?: {
        categoryServices: number
    }
}

interface CategoryCardProps {
    category: Category
    onEdit: (category: Category) => void
    onDelete: (category: Category) => void
}

export default function CategoryCard({ category, onEdit, onDelete }: CategoryCardProps) {
    const servicesCount = category._count?.categoryServices || 0

    return (
        <div className="hover:border-primary/20 group rounded-lg border border-gray-200 bg-white p-4 transition-all duration-200 hover:shadow-lg">
            <div className="flex items-center justify-between">
                {/* Lado esquerdo: Ícone e nome da categoria */}
                <div className="flex min-w-0 flex-1 items-center space-x-3">
                    <div className="flex-shrink-0">
                        <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-lg">
                            <LuTags className="text-primary h-5 w-5" />
                        </div>
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-medium text-gray-900">
                            {category.title}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                            {servicesCount === 0
                                ? 'Nenhum serviço'
                                : servicesCount === 1
                                  ? '1 serviço'
                                  : `${servicesCount} serviços`}
                        </p>
                    </div>
                </div>

                {/* Lado direito: Botões de ação */}
                <div className="ml-2 flex items-center space-x-1">
                    {/* Em telas pequenas, sempre mostrar botões */}
                    <div className="flex items-center space-x-1 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(category)}
                            className="hover:text-primary hover:bg-primary/10 h-8 w-8 p-0 text-gray-400"
                            title="Editar categoria"
                        >
                            <FaRegEdit className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDelete(category)}
                            className="h-8 w-8 p-0 text-gray-400 hover:bg-red-50 hover:text-red-600"
                            title="Excluir categoria"
                        >
                            <FaRegTrashAlt className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
