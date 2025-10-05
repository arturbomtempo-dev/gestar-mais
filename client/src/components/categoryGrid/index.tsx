'use client'

import { useState, useEffect } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/axios'
import { Button } from '@/components/ui/button'
import CategoryCard from '@/components/categoryCard'
import CategoryModal from '@/components/categoryModal'
import DeleteCategoryModal from '@/components/deleteCategoryModal'

interface Category {
    id: string
    title: string
    createdAt: string
    updatedAt: string
    _count?: {
        categoryServices: number
    }
}

export default function CategoryGrid() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)

    // Buscar categorias
    const fetchCategories = async () => {
        try {
            setLoading(true)
            const response = await api.get('/categories')
            setCategories(response.data)
        } catch (error: any) {
            console.error('Erro ao carregar categorias:', error)
            toast.error('Erro ao carregar categorias')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchCategories()
    }, [])

    // Handlers dos modals
    const handleEditSuccess = () => {
        setIsEditModalOpen(false)
        setSelectedCategory(null)
        toast.success('Categoria atualizada com sucesso!')
        // Recarrega a página para atualizar a lista
        window.location.reload()
    }

    const handleDeleteSuccess = () => {
        setIsDeleteModalOpen(false)
        setSelectedCategory(null)
        toast.success('Categoria excluída com sucesso!')
        // Recarrega a página para atualizar a lista
        window.location.reload()
    }

    // Handlers dos cards
    const handleEditCategory = (category: Category) => {
        setSelectedCategory(category)
        setIsEditModalOpen(true)
    }

    const handleDeleteCategory = (category: Category) => {
        setSelectedCategory(category)
        setIsDeleteModalOpen(true)
    }

    // Close handlers
    const handleCloseEditModal = () => {
        setIsEditModalOpen(false)
        setSelectedCategory(null)
    }

    const handleCloseDeleteModal = () => {
        setIsDeleteModalOpen(false)
        setSelectedCategory(null)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <Loader2 className="text-primary mx-auto mb-4 h-8 w-8 animate-spin" />
                    <p className="text-gray-600">Carregando categorias...</p>
                </div>
            </div>
        )
    }

    if (categories.length === 0) {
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
        )
    }

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {categories.map((category) => (
                    <CategoryCard
                        key={category.id}
                        category={category}
                        onEdit={handleEditCategory}
                        onDelete={handleDeleteCategory}
                    />
                ))}
            </div>

            {/* Modals */}
            <CategoryModal
                isOpen={isEditModalOpen}
                onClose={handleCloseEditModal}
                onSuccess={handleEditSuccess}
                category={selectedCategory}
            />

            <DeleteCategoryModal
                isOpen={isDeleteModalOpen}
                onClose={handleCloseDeleteModal}
                onSuccess={handleDeleteSuccess}
                category={selectedCategory}
            />
        </>
    )
}
