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
import { useState } from 'react';

interface NurseStatusToggleProps {
    nurseName: string;
    status: 'APPROVED' | 'PENDING' | 'REJECTED' | 'DEACTIVATED';
    onApprove: () => void;
    onReject: () => void;
    isLoading?: boolean;
    isDeactivated?: boolean;
}

export default function NurseStatusToggle({
    nurseName,
    status,
    onApprove,
    onReject,
    isLoading = false,
    isDeactivated = false,
}: NurseStatusToggleProps) {
    const [showApproveDialog, setShowApproveDialog] = useState(false);
    const [showRejectDialog, setShowRejectDialog] = useState(false);

    const isApproved = status === 'APPROVED';
    const isRejected = status === 'REJECTED';

    const handleApproveClick = () => {
        if (!isApproved && !isLoading) {
            setShowApproveDialog(true);
        }
    };

    const handleRejectClick = () => {
        if (!isRejected && !isLoading) {
            setShowRejectDialog(true);
        }
    };

    const confirmApprove = () => {
        onApprove();
        setShowApproveDialog(false);
    };

    const confirmReject = () => {
        onReject();
        setShowRejectDialog(false);
    };

    return (
        <>
            <div className="flex flex-col gap-2">
                <div className="flex gap-2">
                    {/* Botão Aprovar */}
                    <button
                        type="button"
                        onClick={handleApproveClick}
                        disabled={isApproved || isLoading}
                        className={`
                        group relative inline-flex items-center rounded-full
                        transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2
                        h-6 w-20 text-sm px-1
                        ${
                            isApproved
                                ? 'bg-[#2fb20b52] focus:ring-green-500'
                                : 'bg-gray-200 focus:ring-green-500'
                        }
                        ${isApproved || isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-lg'}
                    `}
                        role="switch"
                        aria-checked={isApproved}
                        aria-label="Aprovar enfermeira"
                    >
                        {/* Texto do estado */}
                        <span
                            className={`
                            absolute font-semibold transition-opacity duration-200 z-10 text-xs
                            ${isApproved ? 'text-green-800 left-2' : 'text-gray-600 left-2'}
                        `}
                        >
                            {isApproved ? 'Aprovada' : 'Aprovar'}
                        </span>

                        {/* Botão deslizante */}
                        {isApproved && (
                            <span
                                className="
                                absolute top-1 right-1 inline-block rounded-full bg-white shadow-lg
                                h-4 w-4
                            "
                            />
                        )}
                    </button>

                    {/* Botão Rejeitar */}
                    <button
                        type="button"
                        onClick={handleRejectClick}
                        disabled={isRejected || isLoading || isDeactivated}
                        className={`
                        group relative inline-flex items-center rounded-full
                        transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2
                        h-6 w-20 text-sm px-1
                        ${
                            isRejected
                                ? 'bg-[#f8717194] focus:ring-red-500'
                                : 'bg-gray-200 focus:ring-red-500'
                        }
                        ${isRejected || isLoading || isDeactivated ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-lg'}
                    `}
                        role="switch"
                        aria-checked={isRejected}
                        aria-label="Rejeitar enfermeira"
                    >
                        {/* Texto do estado */}
                        <span
                            className={`
                            absolute font-semibold transition-opacity duration-200 z-10 text-xs
                            ${isRejected ? 'text-red-800 left-2' : 'text-gray-600 left-2'}
                        `}
                        >
                            {isRejected ? 'Rejeitada' : 'Rejeitar'}
                        </span>

                        {/* Botão deslizante */}
                        {isRejected && (
                            <span
                                className="
                                absolute top-1 right-1 inline-block rounded-full bg-white shadow-lg
                                h-4 w-4
                            "
                            />
                        )}
                    </button>
                </div>

                {/* Mensagem informativa para enfermeiras desassociadas */}
                {isDeactivated && (
                    <div className="bg-blue-50 border border-blue-300 rounded-lg p-3">
                        <p className="text-xs text-blue-700 text-center">
                            <strong>Conta Desassociada</strong>
                        </p>
                        <p className="text-xs text-blue-600 mt-1 text-center">
                            Esta enfermeira se desassociou. Você pode reativá-la aprovando
                            novamente.
                        </p>
                    </div>
                )}
            </div>

            {/* Modal de Confirmação - Aprovar */}
            <AlertDialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {isDeactivated ? 'Reativar Enfermeira' : 'Aprovar Enfermeira'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {isDeactivated ? (
                                <>
                                    Tem certeza que deseja reativar <strong>{nurseName}</strong>?
                                    Esta enfermeira poderá acessar o sistema novamente e oferecer
                                    serviços.
                                </>
                            ) : (
                                <>
                                    Tem certeza que deseja aprovar <strong>{nurseName}</strong>?
                                    Esta enfermeira poderá acessar o sistema e oferecer serviços.
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmApprove}>Confirmar</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Modal de Confirmação - Rejeitar */}
            <AlertDialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Rejeitar Enfermeira</AlertDialogTitle>
                        <AlertDialogDescription>
                            Tem certeza que deseja rejeitar <strong>{nurseName}</strong>? Esta
                            enfermeira não poderá acessar o sistema.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmReject}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            Confirmar
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
