'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RatingModal } from '@/components/calendar_components/rating/RatingModal';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/axios';
import { toast } from 'sonner';
import { asAxiosError } from '@/types/axios-error';

export default function AvaliarConsultaPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const appointmentId = searchParams.get('appointmentId');
    
    const [isOpen, setIsOpen] = useState(false);
    const [appointment, setAppointment] = useState<{
        id: string;
        nurseId: string;
        patientId: string;
    } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!appointmentId) {
            router.push('/');
            return;
        }

        // Buscar dados da consulta
        const fetchAppointment = async () => {
            try {
                const response = await api.get(`/appointments/${appointmentId}`);
                
                // Verificar se a consulta está completa
                if (response.data.status !== 'COMPLETED') {
                    toast.error('Esta consulta ainda não foi concluída.');
                    router.push('/');
                    return;
                }

                // Verificar se já foi avaliada
                try {
                    await api.get(`/rating/appointment/${appointmentId}`);
                    toast.info('Esta consulta já foi avaliada.');
                    router.push('/');
                    return;
                } catch (error) {
                    const err = asAxiosError(error);
                    // Se der 404, significa que não foi avaliada ainda (OK)
                    if (err.response?.status !== 404) {
                        throw error;
                    }
                }

                setAppointment({
                    id: response.data.id,
                    nurseId: response.data.nurseId,
                    patientId: response.data.patientId,
                });
                setIsOpen(true);
            } catch (error) {
                console.error('Erro ao buscar consulta:', error);
                toast.error('Erro ao carregar consulta.');
                router.push('/');
            } finally {
                setLoading(false);
            }
        };

        fetchAppointment();
    }, [appointmentId, router]);

    const handleClose = () => {
        setIsOpen(false);
        router.push('/');
    };

    const handleSuccess = () => {
        setIsOpen(false);
        router.push('/');
    };

    if (loading || !appointment) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <RatingModal
                appointment={appointment}
                isOpen={isOpen}
                onClose={handleClose}
                onSuccess={handleSuccess}
            />
        </div>
    );
}
