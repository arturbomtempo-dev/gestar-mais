'use client'

import { useState } from 'react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { FaRegTrashAlt } from 'react-icons/fa'
import { toast } from 'sonner'
import { api } from '@/lib/axios'
import { useAuth } from '@/hooks/use-auth'

interface Category {
    id: string
    title: string
    createdAt: string
    updatedAt: string
    _count?: {
        categoryServices: number
    }
}

interface DeleteCategoryModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    category: Category | null
}

export default function DeleteCategoryModal({
    isOpen,
    onClose,
    onSuccess,
    category,
}: DeleteCategoryModalProps) {
    const [isDeleting, setIsDeleting] = useState(false)
    const { user } = useAuth()

    if (!category) return null

    const servicesCount = category._count?.categoryServices || 0

    const handleDelete = async () => {
        setIsDeleting(true)

        try {
            if (!user) {
                toast.error('Você precisa estar logado para realizar esta ação')
                return
            }

            if (user.role !== 'ADMIN') {
                toast.error('Você não tem permissão para realizar esta ação')
                return
            }

            await api.delete(`/categories/${category.id}`)

            toast.success('Categoria excluída com sucesso!')
            onSuccess()
            onClose()
        } catch (error: any) {
            console.error('Erro ao excluir categoria:', error)

            if (error.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.')
            } else if (error.response?.status === 403) {
                toast.error('Você não tem permissão para realizar esta ação')
            } else if (error.response?.status === 404) {
                toast.error('Categoria não encontrada')
            } else {
                toast.error(error.response?.data?.message || 'Erro interno do servidor')
            }
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <div className="flex items-center space-x-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50">
                            <FaRegTrashAlt className="h-4 w-4 text-red-600" />
                        </div>
                        <div>
                            <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                                Excluir Categoria
                            </AlertDialogTitle>
                        </div>
                    </div>
                    <AlertDialogDescription className="mt-3 text-gray-600">
                        Tem certeza que deseja excluir a categoria{' '}
                        <span className="font-medium text-gray-900">"{category.title}"</span>?
                        {servicesCount > 0 && (
                            <span className="mt-2 block rounded bg-amber-50 p-2 text-sm text-amber-700">
                                ⚠️ Esta categoria possui {servicesCount} serviço
                                {servicesCount > 1 ? 's' : ''} associado
                                {servicesCount > 1 ? 's' : ''}. As associações serão removidas, mas
                                os serviços não serão excluídos.
                            </span>
                        )}
                        <span className="mt-2 block text-sm">Esta ação não pode ser desfeita.</span>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel
                        disabled={isDeleting}
                        className="text-gray-600 hover:text-gray-800"
                    >
                        Cancelar
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="bg-red-600 text-white hover:bg-red-700"
                    >
                        {isDeleting ? 'Excluindo...' : 'Excluir Categoria'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
