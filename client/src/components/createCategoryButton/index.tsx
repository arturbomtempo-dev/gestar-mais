'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import CategoryModal from '@/components/categoryModal'
import { toast } from 'sonner'

export default function CreateCategoryButton() {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

    const handleCreateSuccess = () => {
        setIsCreateModalOpen(false)
        toast.success('Categoria criada com sucesso!')
        // Recarrega a página para atualizar a lista
        window.location.reload()
    }

    const handleCloseCreateModal = () => {
        setIsCreateModalOpen(false)
    }

    return (
        <>
            <Button
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-primary hover:bg-hover inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
            >
                <Plus className="h-4 w-4" />
                Nova Categoria
            </Button>

            <CategoryModal
                isOpen={isCreateModalOpen}
                onClose={handleCloseCreateModal}
                onSuccess={handleCreateSuccess}
                category={null}
            />
        </>
    )
}
