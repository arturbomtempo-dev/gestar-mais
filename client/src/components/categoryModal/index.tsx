'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { X } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/axios'
import { useAuth } from '@/hooks/use-auth'

interface Category {
    id: string
    title: string
    createdAt: string
    updatedAt: string
}

interface CategoryModalProps {
    isOpen: boolean
    onClose: () => void
    onSuccess: () => void
    category?: Category | null // null para criar, Category para editar
}

export default function CategoryModal({
    isOpen,
    onClose,
    onSuccess,
    category,
}: CategoryModalProps) {
    const [name, setName] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [errors, setErrors] = useState<{ name?: string }>({})
    const { user } = useAuth()

    const isEditing = !!category

    // Reset form quando modal abre/fecha ou categoria muda
    useEffect(() => {
        if (isOpen) {
            setName(category?.title || '')
            setErrors({})
        } else {
            setName('')
            setErrors({})
        }
    }, [isOpen, category])

    // Validação do nome
    const validateName = (value: string) => {
        if (!value.trim()) {
            return 'Nome da categoria é obrigatório'
        }
        if (value.length > 100) {
            return 'Nome deve ter no máximo 100 caracteres'
        }
        return null
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        // Validação
        const nameError = validateName(name)
        if (nameError) {
            setErrors({ name: nameError })
            return
        }

        setErrors({})
        setIsLoading(true)

        try {
            if (!user) {
                toast.error('Você precisa estar logado para realizar esta ação')
                return
            }

            if (user.role !== 'ADMIN') {
                toast.error('Você não tem permissão para realizar esta ação')
                return
            }

            const url = isEditing ? `/categories/${category.id}` : '/categories'
            const method = isEditing ? 'patch' : 'post'

            await api[method](url, { name: name.trim() })

            toast.success(
                isEditing ? 'Categoria atualizada com sucesso!' : 'Categoria criada com sucesso!'
            )

            onSuccess()
            onClose()
        } catch (error: any) {
            console.error('Erro ao salvar categoria:', error)

            if (error.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.')
            } else if (error.response?.status === 403) {
                toast.error('Você não tem permissão para realizar esta ação')
            } else if (error.response?.status === 409) {
                toast.error('Já existe uma categoria com este nome')
            } else {
                toast.error(error.response?.data?.message || 'Erro interno do servidor')
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setName(value)

        // Limpar erro em tempo real
        if (errors.name && value.trim()) {
            setErrors({ ...errors, name: undefined })
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="mx-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg bg-white shadow-xl">
                <div className="flex items-center justify-between p-4 pb-4 sm:p-6">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 sm:text-xl">
                            {isEditing ? 'Editar Categoria' : 'Adicionar Nova Categoria'}
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                            {isEditing
                                ? 'Altere o nome da categoria'
                                : 'Digite o nome da nova categoria'}
                        </p>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        disabled={isLoading}
                        className="ml-2 h-8 w-8 flex-shrink-0 p-0 text-gray-400 hover:text-gray-600"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="px-4 pb-4 sm:px-6 sm:pb-6">
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="categoryName" className="text-sm font-medium">
                                Nome da Categoria *
                            </Label>
                            <Input
                                id="categoryName"
                                type="text"
                                value={name}
                                onChange={handleNameChange}
                                placeholder="Ex: Amamentação, Cuidados, Parto..."
                                disabled={isLoading}
                                className={`mt-2 ${
                                    errors.name ? 'border-red-500 focus:border-red-500' : ''
                                }`}
                                maxLength={100}
                            />
                            {errors.name && (
                                <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isLoading}
                            className="w-full px-6 sm:w-auto"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-primary hover:bg-hover w-full text-white sm:flex-1"
                        >
                            {isLoading
                                ? 'Salvando...'
                                : isEditing
                                  ? 'Atualizar Categoria'
                                  : 'Adicionar Categoria'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
