'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FaRegEdit } from 'react-icons/fa';
import { toast } from 'sonner';

interface Category {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
}

interface CategoryModalProps {
    isOpen?: boolean;
    onClose?: () => void;
    category?: Category | null;
    onSuccess?: () => void;
    mode?: 'create' | 'edit';
}

export default function CategoryModal({
    isOpen: controlledOpen,
    onClose: controlledOnClose,
    onSuccess,
    category,
    mode = 'create',
}: CategoryModalProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen! : internalOpen;

    const closeModal = () => {
        if (isControlled && controlledOnClose) {
            controlledOnClose();
        } else {
            setInternalOpen(false);
        }
    };
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ name?: string }>({});
    const { user } = useAuth();

    const isEditing = mode === 'edit' || (isControlled && !!category);

    const handleEditClick = async () => {
        if (mode === 'edit' && category) {
            try {
                const response = await api.get(`/categories/${category.id}`);
                const data = response.data || {};
                setEditingCategory(data);
                setInternalOpen(true);
            } catch (err) {
                console.error('Erro ao buscar categoria:', err);
                toast.error('Erro ao carregar dados da categoria');
            }
        }
    };

    useEffect(() => {
        if (isOpen) {
            const categoryToUse = editingCategory || category;
            setName(categoryToUse?.title || '');
            setErrors({});
        } else {
            setName('');
            setErrors({});
            if (mode === 'edit') {
                setEditingCategory(null);
            }
        }
    }, [isOpen, category, editingCategory, mode]);

    const validateName = (value: string) => {
        if (!value.trim()) {
            return 'Nome da categoria é obrigatório';
        }
        if (value.length > 100) {
            return 'Nome deve ter no máximo 100 caracteres';
        }
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const nameError = validateName(name);
        if (nameError) {
            setErrors({ name: nameError });
            return;
        }

        setErrors({});
        setIsLoading(true);

        try {
            if (!user) {
                toast.error('Você precisa estar logado para realizar esta ação');
                return;
            }

            if (user.role !== 'ADMIN') {
                toast.error('Você não tem permissão para realizar esta ação');
                return;
            }

            const categoryToUse = editingCategory || category;
            const url = isEditing ? `/categories/${categoryToUse!.id}` : '/categories';
            const method = isEditing ? 'patch' : 'post';

            await api[method](url, { name: name.trim() });

            if (isEditing) {
                toast.success('Categoria atualizada com sucesso!');
            } else {
                toast.success('Categoria criada com sucesso!');
            }

            onSuccess?.();
            closeModal();
        } catch (error: unknown) {
            console.error('Erro ao salvar categoria:', error);

            const err = asAxiosError(error);

            if (err.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
            } else if (err.response?.status === 403) {
                toast.error('Você não tem permissão para realizar esta ação');
            } else if (err.response?.status === 409) {
                toast.error('Já existe uma categoria com este nome');
            } else {
                toast.error(err.response?.data?.message || 'Erro interno do servidor');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setName(value);

        if (errors.name && value.trim()) {
            setErrors({ ...errors, name: undefined });
        }
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (isControlled && controlledOnClose) {
                    if (!open) controlledOnClose();
                } else {
                    setInternalOpen(open);
                }
            }}
        >
            {!isControlled && (
                <DialogTrigger asChild>
                    {mode === 'edit' ? (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleEditClick();
                            }}
                            className="cursor-pointer hover:text-primary hover:bg-primary/10 h-8 w-8 p-0 text-gray-400"
                            title="Editar categoria"
                        >
                            <FaRegEdit className="h-3.5 w-3.5 text-primary cursor-pointer" />
                        </Button>
                    ) : (
                        <Button className="bg-primary hover:bg-hover inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-white transition-colors sm:w-auto whitespace-nowrap">
                            <Plus className="h-4 w-4" />
                            Adicionar Categoria
                        </Button>
                    )}
                </DialogTrigger>
            )}
            <DialogContent className="[&>button]:hover:bg-primary [&>button]:hover:text-white [&>button]:transition [&>button]:ease-in-out [&>button]:duration [&>button]:rounded-md [&>button]:p-2 [&>button]:cursor-pointer sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isEditing ? 'Editar Categoria' : 'Adicionar Nova Categoria'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Altere o nome da categoria'
                            : 'Digite o nome da nova categoria'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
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
                            className={errors.name ? 'border-red-500 focus:border-red-500' : ''}
                            maxLength={100}
                        />
                        {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                    </div>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeModal}
                            disabled={isLoading}
                            className="w-full sm:w-auto cursor-pointer hover:bg-gray-200"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="bg-primary cursor-pointer hover:bg-hover w-full text-white sm:w-auto"
                        >
                            {isLoading
                                ? 'Salvando...'
                                : isEditing
                                  ? 'Atualizar Categoria'
                                  : 'Adicionar Categoria'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
