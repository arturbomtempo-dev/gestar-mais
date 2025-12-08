'use client';

import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import { RiServiceFill, RiServiceLine } from 'react-icons/ri';
import { toast } from 'sonner';

interface NurseAssociationButtonProps {
    serviceId: string;
    serviceName: string;
    onAssociationChange?: () => void;
}

export default function NurseAssociationButton({
    serviceId,
    serviceName,
    onAssociationChange,
}: NurseAssociationButtonProps) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const [isAssociated, setIsAssociated] = useState(false);
    const [loading, setLoading] = useState(false);
    const [checkingAssociation, setCheckingAssociation] = useState(true);

    const isNurse = user?.role === 'NURSE';

    // Verificar se a enfermeira já está associada ao serviço
    const checkAssociation = useCallback(async () => {
        if (!isNurse || !user?.sub) {
            setCheckingAssociation(false);
            return;
        }

        try {
            setCheckingAssociation(true);
            const response = await api.get(`/services/${serviceId}/nurses`);
            const nurses = response.data || [];
            const isCurrentNurseAssociated = nurses.some(
                (nurse: { id?: string }) => nurse.id === user.sub
            );
            setIsAssociated(isCurrentNurseAssociated);
        } catch (error) {
            console.error('Erro ao verificar associação:', error);
            toast.error('Erro ao verificar associação com o serviço');
        } finally {
            setCheckingAssociation(false);
        }
    }, [isNurse, user?.sub, serviceId]);

    // Associar enfermeira ao serviço
    const handleAssociate = async () => {
        if (!user?.sub) return;

        try {
            setLoading(true);
            await api.post(`/services/${serviceId}/nurses/${user.sub}`);
            setIsAssociated(true);
            toast.success(`Você foi associada ao serviço "${serviceName}"`);
            try {
                queryClient.invalidateQueries({
                    predicate: (query) =>
                        Array.isArray(query.queryKey) && query.queryKey[0] === 'nurses',
                });
                queryClient.invalidateQueries({
                    predicate: (query) =>
                        Array.isArray(query.queryKey) &&
                        query.queryKey[0] === 'user' &&
                        query.queryKey[1] === user.sub,
                });
            } catch (e) {
                console.error('Erro ao invalidar cache após associação', e);
            }
            onAssociationChange?.();
        } catch (error) {
            console.error('Erro ao associar enfermeira:', error);
            const err = asAxiosError(error);

            if (err?.response?.status === 409) {
                toast.error('Você já está associada a este serviço');
            } else if (err?.response?.status === 400) {
                toast.error('Erro: Usuário não é enfermeira ou não encontrado');
            } else {
                toast.error('Erro ao se associar ao serviço');
            }
        } finally {
            setLoading(false);
        }
    };

    // Desassociar enfermeira do serviço
    const handleDisassociate = async () => {
        if (!user?.sub) return;

        try {
            setLoading(true);
            await api.delete(`/services/${serviceId}/nurses/${user.sub}`);
            setIsAssociated(false);
            toast.success(`Você foi desassociada do serviço "${serviceName}"`);
            // Invalidate nurses list and current user's cache so UI updates
            try {
                queryClient.invalidateQueries({
                    predicate: (query) =>
                        Array.isArray(query.queryKey) && query.queryKey[0] === 'nurses',
                });
                queryClient.invalidateQueries({
                    predicate: (query) =>
                        Array.isArray(query.queryKey) &&
                        query.queryKey[0] === 'user' &&
                        query.queryKey[1] === user.sub,
                });
            } catch (e) {
                console.error('Erro ao invalidar cache após desassociação', e);
            }
            onAssociationChange?.();
        } catch (error: unknown) {
            console.error('Erro ao desassociar enfermeira:', error);
            const err = asAxiosError(error);

            if (err?.response?.status === 404) {
                toast.error('Associação não encontrada');
            } else {
                toast.error('Erro ao se desassociar do serviço');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClick = () => {
        if (isAssociated) {
            handleDisassociate();
        } else {
            handleAssociate();
        }
    };

    useEffect(() => {
        checkAssociation();
    }, [checkAssociation]);

    // Não renderizar se não for enfermeira
    if (!isNurse) {
        return null;
    }

    // Loading inicial para verificar associação
    if (checkingAssociation) {
        return (
            <button
                disabled
                className="flex items-center gap-2 rounded-full px-4 py-1 text-sm font-medium transition-colors bg-gray-200 text-gray-500 cursor-not-allowed"
            >
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent"></div>
                Verificando...
            </button>
        );
    }

    return (
        <button
            onClick={handleClick}
            disabled={loading}
            className={`flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium transition-colors cursor-pointer ${
                isAssociated
                    ? 'bg-[var(--primary-color)] text-[var(--white-color)] hover:bg-[var(--hover-color)]'
                    : 'bg-purple-100 text-purple-700 hover:bg-purple-200 disabled:bg-purple-100 disabled:text-purple-500'
            } disabled:cursor-not-allowed`}
        >
            {loading ? (
                <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                    {isAssociated ? 'Desassociando...' : 'Associando...'}
                </>
            ) : isAssociated ? (
                <>
                    <RiServiceFill className="h-4 w-4" />
                    Associada
                </>
            ) : (
                <>
                    <RiServiceLine className="h-4 w-4" />
                    Associar-se
                </>
            )}
        </button>
    );
}
