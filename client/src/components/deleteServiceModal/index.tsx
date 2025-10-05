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

interface Service {
    id: string
    title: string
}

interface DeleteServiceModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    service: Service | null
}

export default function DeleteServiceModal({
    isOpen,
    onClose,
    onSuccess,
    service,
}: DeleteServiceModalProps) {
    const [isDeleting, setIsDeleting] = useState(false)

    if (!service) return null

    const handleDelete = async () => {
        setIsDeleting(true)

        try {
            await api.delete(`/services/${service.id}`)
            toast.success('Serviço excluído com sucesso!')
            onSuccess()
        } catch (error: any) {
            console.error('Erro ao excluir serviço:', error)

            if (error.response?.status === 404) {
                toast.error('Serviço não encontrado')
            } else if (error.response?.status === 403) {
                toast.error('Você não tem permissão para excluir este serviço')
            } else {
                toast.error('Erro ao excluir serviço. Tente novamente.')
            }
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent className="sm:max-w-[425px]">
                <AlertDialogHeader>
                    <div className="mb-2 flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                            <FaRegTrashAlt className="h-6 w-6 text-red-600" />
                        </div>
                        <div>
                            <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                                Excluir Serviço
                            </AlertDialogTitle>
                        </div>
                    </div>

                    <AlertDialogDescription className="text-sm leading-relaxed text-gray-600">
                        Tem certeza que deseja excluir o serviço{' '}
                        <span className="font-medium text-gray-900">"{service.title}"</span>?
                    </AlertDialogDescription>

                    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                        <div className="flex items-start gap-2">
                            <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-100">
                                <span className="text-xs font-bold text-amber-600">!</span>
                            </div>
                            <p className="text-sm text-amber-700">
                                <strong>Atenção:</strong> Esta ação não pode ser desfeita. Todos os
                                dados relacionados ao serviço serão permanentemente removidos.
                            </p>
                        </div>
                    </div>
                </AlertDialogHeader>

                <AlertDialogFooter className="gap-3 sm:gap-2">
                    <AlertDialogCancel
                        onClick={onClose}
                        disabled={isDeleting}
                        className="flex-1 sm:flex-none"
                    >
                        Cancelar
                    </AlertDialogCancel>

                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="flex-1 bg-red-600 hover:bg-red-700 focus:ring-red-500 sm:flex-none"
                    >
                        {isDeleting ? (
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                Excluindo...
                            </div>
                        ) : (
                            'Excluir Serviço'
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
