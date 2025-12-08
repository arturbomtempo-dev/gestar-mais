'use client';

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
import { useAuth } from '@/hooks/use-auth';
import { useDeactivateNurse } from '@/hooks/use-user-data';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { asAxiosError } from '@/types/axios-error';

interface DeactivateNurseModalProps {
    triggerClassName?: string;
}

export default function DeactivateNurseModal({ triggerClassName }: DeactivateNurseModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const { user, logout } = useAuth();
    const deactivateNurse = useDeactivateNurse();
    const router = useRouter();

    const handleDeactivate = async () => {
        if (!user?.sub) {
            toast.error('Você precisa estar logado para realizar esta ação');
            return;
        }

        try {
            await deactivateNurse.mutateAsync(user.sub);
            toast.success('Sua conta foi desassociada com sucesso!');
            setIsOpen(false);

            // Aguarda um pouco para mostrar o toast antes de fazer logout
            setTimeout(() => {
                logout();
                router.push('/');
            }, 1500);
        } catch (error: unknown) {
            console.error('Erro ao desassociar conta:', error);
            const err = asAxiosError(error);

            if (err?.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
            } else if (err?.response?.status === 403) {
                toast.error('Você não tem permissão para realizar esta ação');
            } else {
                toast.error(
                    err?.response?.data?.message || 'Erro ao desassociar conta. Tente novamente.'
                );
            }
        }
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
                <Button
                    variant="destructive"
                    className={`border-destructive text-destructive cursor-pointer border-2 bg-white hover:border-red-400 hover:bg-red-400 hover:text-white ${triggerClassName || ''}`}
                >
                    Desassociar da Plataforma
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Desassociar da Plataforma</AlertDialogTitle>
                    <AlertDialogDescription>
                        <div className="space-y-3">
                            <p>
                                Tem certeza que deseja desassociar sua conta da plataforma Gestar+?
                            </p>
                            <div className="rounded-lg bg-yellow-50 p-4 border border-yellow-200">
                                <p className="text-sm text-yellow-800 font-semibold mb-2">
                                    ⚠️ Importante:
                                </p>
                                <ul className="text-sm text-yellow-700 space-y-1 list-disc list-inside">
                                    <li>Você não poderá mais acessar a plataforma</li>
                                    <li>Seu perfil não aparecerá mais para as pacientes</li>
                                    <li>Não será possível agendar novas consultas</li>
                                    <li>Seus dados serão preservados no sistema</li>
                                </ul>
                            </div>
                            <div className="rounded-lg bg-blue-50 p-4 border border-blue-200">
                                <p className="text-sm text-blue-800 font-semibold mb-2">
                                    🔄 Quer voltar no futuro?
                                </p>
                                <p className="text-sm text-blue-700">
                                    Entre em contato com nosso suporte em{' '}
                                    <strong>contato.gestarmais@gmail.com</strong> para reativar sua
                                    conta. Não crie um novo cadastro!
                                </p>
                            </div>
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDeactivate}
                        disabled={deactivateNurse.isPending}
                        className="bg-red-600 hover:bg-red-700"
                    >
                        {deactivateNurse.isPending ? 'Desassociando...' : 'Confirmar Desassociação'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
