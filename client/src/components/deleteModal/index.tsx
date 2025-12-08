'use client';

import { useState } from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { FaRegTrashAlt } from 'react-icons/fa';
import { toast } from 'sonner';
import { api } from '@/lib/axios';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { truncateText } from '@/utils/truncateText';
import { asAxiosError } from '@/types/axios-error';

type DeleteType = 'service' | 'category' | 'profile' | 'educationalContent';
type TriggerVariant = 'icon' | 'button';

interface DeleteModalProps {
    onSuccess?: () => void;
    type: DeleteType;
    triggerVariant?: TriggerVariant;
    triggerText?: string;
    triggerClassName?: string;
    disabled?: boolean;
    item?: {
        id: string;
        name: string;
        // Para categorias com serviços associados
        servicesCount?: number;
    };
}

const getModalConfig = (type: DeleteType, itemName?: string) => {
    switch (type) {
        case 'service':
            return {
                title: 'Excluir Serviço',
                description: `Tem certeza que deseja excluir o serviço "${truncateText(itemName || '', 35)}"?`,
                warning:
                    'Atenção: Esta ação não pode ser desfeita. Todos os dados relacionados ao serviço serão permanentemente removidos.',
                actionText: 'Excluir Serviço',
                loadingText: 'Excluindo...',
                successMessage: 'Serviço excluído com sucesso!',
                endpoint: '/services',
            };
        case 'category':
            return {
                title: 'Excluir Categoria',
                description: `Tem certeza que deseja excluir a categoria "${truncateText(itemName || '', 35)}"?`,
                warning: '',
                actionText: 'Excluir Categoria',
                loadingText: 'Excluindo...',
                successMessage: 'Categoria excluída com sucesso!',
                endpoint: '/categories',
            };
        case 'profile':
            return {
                title: 'Excluir Perfil',
                description: 'Tem certeza que deseja excluir seu perfil?',
                warning:
                    'Atenção: Esta ação não pode ser desfeita. Todos os dados relacionados ao seu perfil serão permanentemente removidos.',
                actionText: 'Excluir Perfil',
                loadingText: 'Excluindo...',
                successMessage: 'Perfil excluído com sucesso!',
                endpoint: '/users',
            };
        case 'educationalContent':
            return {
                title: 'Excluir Conteúdo Educacional',
                description: `Tem certeza que deseja excluir o conteúdo "${truncateText(itemName || '', 35)}"?`,
                warning:
                    'Atenção: Esta ação não pode ser desfeita. Todos os dados relacionados ao conteúdo serão permanentemente removidos.',
                actionText: 'Excluir Conteúdo',
                loadingText: 'Excluindo...',
                successMessage: 'Conteúdo excluído com sucesso!',
                endpoint: '/educational-contents',
            };
    }
};

export default function DeleteModal({
    onSuccess,
    type,
    triggerVariant = 'button',
    triggerText,
    triggerClassName,
    disabled = false,
    item,
}: DeleteModalProps) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const { user } = useAuth();
    const router = useRouter();

    const config = getModalConfig(type, item?.name);

    const handleDelete = async () => {
        setIsDeleting(true);

        try {
            // Verificações de autenticação e permissão
            if (!user) {
                toast.error('Você precisa estar logado para realizar esta ação');
                return;
            }

            if ((type === 'service' || type === 'category') && user.role !== 'ADMIN') {
                toast.error('Você não tem permissão para realizar esta ação');
                return;
            }

            if (
                type === 'educationalContent' &&
                !(user.role === 'ADMIN' || user.role === 'NURSE')
            ) {
                toast.error('Você não tem permissão para realizar esta ação');
                return;
            }

            let deleteUrl = '';

            if (type === 'profile') {
                // Para perfil, primeiro buscar o ID do usuário
                const meResponse = await api.get('/auth/me');
                const userId = meResponse?.data?.sub;

                if (!userId) {
                    toast.error('ID do usuário não encontrado.');
                    return;
                }

                deleteUrl = `${config.endpoint}/${userId}`;
            } else if (item?.id) {
                deleteUrl = `${config.endpoint}/${item.id}`;
            } else {
                toast.error('ID do item não encontrado');
                return;
            }

            await api.delete(deleteUrl);

            toast.success(config.successMessage);

            if (type === 'profile') {
                router.push('/');
            } else {
                onSuccess?.();
                setIsOpen(false);
            }
        } catch (error: unknown) {
            console.error(`Erro ao excluir ${type}:`, error);
            const err = asAxiosError(error);

            if (err?.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
            } else if (err?.response?.status === 403) {
                toast.error('Você não tem permissão para realizar esta ação');
            } else if (err?.response?.status === 404) {
                toast.error(`${config.title.split(' ')[1]} não encontrado`);
            } else {
                toast.error(
                    err?.response?.data?.message || `Erro ao excluir ${type}. Tente novamente.`
                );
            }
        } finally {
            setIsDeleting(false);
        }
    };

    const getTriggerButton = () => {
        if (triggerVariant === 'icon') {
            return (
                <button
                    className={`p-2 rounded-md h-8 w-8 text-destructive cursor-pointer transition-colors hover:bg-gray-100 ${triggerClassName || ''}`}
                    title="Excluir"
                    disabled={disabled}
                >
                    <FaRegTrashAlt className="h-3.5 w-3.5" />
                </button>
            );
        } else {
            return (
                <Button
                    variant="destructive"
                    className={`border-destructive text-destructive cursor-pointer border-2 bg-white hover:border-red-400 hover:bg-red-400 hover:text-white ${triggerClassName || ''}`}
                    disabled={disabled}
                >
                    {triggerText || 'Excluir'}
                </Button>
            );
        }
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>{getTriggerButton()}</AlertDialogTrigger>
            <AlertDialogContent className="sm:max-w-[425px]">
                <AlertDialogHeader>
                    <div className="mb-2 flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                            <FaRegTrashAlt className="h-6 w-6 text-red-600" />
                        </div>
                        <div>
                            <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                                {config.title}
                            </AlertDialogTitle>
                        </div>
                    </div>

                    <AlertDialogDescription className="text-sm leading-relaxed text-gray-600">
                        {config.description}

                        {/* Mostrar aviso especial para categorias com serviços associados */}
                        {type === 'category' &&
                            item?.servicesCount !== undefined &&
                            item.servicesCount > 0 && (
                                <span className="mt-2 block rounded bg-amber-50 p-2 text-sm text-amber-700">
                                    ⚠️ Esta categoria possui {item.servicesCount} serviço
                                    {item.servicesCount > 1 ? 's' : ''} associado
                                    {item.servicesCount > 1 ? 's' : ''}. As associações serão
                                    removidas, mas os serviços não serão excluídos.
                                </span>
                            )}
                    </AlertDialogDescription>

                    {type !== 'category' && (
                        <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
                            <div className="flex items-start gap-2">
                                <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-100">
                                    <span className="text-xs font-bold text-amber-600">!</span>
                                </div>
                                <p className="text-sm text-amber-700">
                                    <strong>{config.warning}</strong>
                                </p>
                            </div>
                        </div>
                    )}
                </AlertDialogHeader>

                <AlertDialogFooter className="gap-3 sm:gap-2">
                    <AlertDialogCancel
                        disabled={isDeleting}
                        className="flex-1 sm:flex-none cursor-pointer hover:bg-gray-100"
                    >
                        Cancelar
                    </AlertDialogCancel>

                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="flex-1 bg-destructive hover:bg-destructive-hover focus:ring-red-500 sm:flex-none cursor-pointer"
                    >
                        {isDeleting ? (
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                {config.loadingText}
                            </div>
                        ) : (
                            config.actionText
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
