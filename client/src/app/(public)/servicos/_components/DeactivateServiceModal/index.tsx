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
} from '@/components/ui/alert-dialog';
import { truncateText } from '@/utils/truncateText';

interface DeactivateServiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    serviceName: string;
    isLoading?: boolean;
}

export default function DeactivateServiceModal({
    isOpen,
    onClose,
    onConfirm,
    serviceName,
    isLoading = false,
}: DeactivateServiceModalProps) {
    return (
        <AlertDialog open={isOpen} onOpenChange={onClose}>
            <AlertDialogContent className="sm:max-w-[425px]">
                <AlertDialogHeader>
                    <AlertDialogTitle>Desativar Serviço</AlertDialogTitle>
                    <AlertDialogDescription>
                        Tem certeza de que deseja desativar o serviço &quot;
                        {truncateText(serviceName, 35)}&quot;?
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel
                        className="cursor-pointer hover:bg-gray-200 "
                        onClick={onClose}
                        disabled={isLoading}
                    >
                        Cancelar
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="bg-destructive hover:bg-destructive-hover focus:ring-destructive cursor-pointer"
                    >
                        {isLoading ? (
                            <div className="flex items-center gap-2">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                Desativando...
                            </div>
                        ) : (
                            'Desativar'
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
