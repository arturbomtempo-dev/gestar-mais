'use client';

import { api } from '@/lib/axios';
import { useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { SuccessCheckmark } from './_components/SuccessCheckmark';
import { asAxiosError } from '@/types/axios-error';

export default function ConfirmationAppointment() {
    const searchParams = useSearchParams();
    const appointmentId = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const confirmAppointment = useCallback(async () => {
        try {
            await api.patch(`/appointments/public/${appointmentId}/confirm`);
            setLoading(false);
        } catch (error) {
            console.error('Erro ao confirmar consulta:', error);
            const err = asAxiosError(error);
            const errorMessage = err?.response?.data?.message || '';
            if (errorMessage.includes('already confirmed')) {
                console.log('Consulta já estava confirmada. Exibindo sucesso.');
                setLoading(false);
                return;
            }

            setError(true);
            setLoading(false);
        }
    }, [appointmentId]);

    useEffect(() => {
        if (!appointmentId) {
            setError(true);
            setLoading(false);
            return;
        }

        confirmAppointment();
    }, [appointmentId, confirmAppointment]);

    if (loading) {
        return (
            <main className="flex min-h-[100dvh] md:min-h-[calc(100dvh+4rem)] items-center justify-center md:mt-[-4rem] md:ml-[-4.5rem] lg:ml-[-4.5rem] bg-primary-light">
                <section className="w-4/5 max-w-2xl rounded-2xl bg-white p-9 lg:p-14">
                    <div className="w-full flex flex-col items-center text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mb-4"></div>
                        <p className="text-lg" style={{ color: 'var(--text-muted-color)' }}>
                            Processando sua confirmação...
                        </p>
                    </div>
                </section>
            </main>
        );
    }

    if (error) {
        return (
            <main className="flex min-h-[100dvh] md:min-h-[calc(100dvh+4rem)] items-center justify-center md:mt-[-4rem] md:ml-[-4.5rem] lg:ml-[-4.5rem] bg-primary-light">
                <section className="w-4/5 max-w-2xl rounded-2xl bg-white p-9 lg:p-14">
                    <div className="w-full flex flex-col items-center text-center">
                        <div className="mb-6 text-6xl">❌</div>
                        <h1
                            className="text-3xl font-bold lg:text-5xl mb-4"
                            style={{ color: 'var(--text-strong-color)' }}
                        >
                            Ops! Algo deu errado
                        </h1>
                        <p
                            className="text-base lg:text-lg mb-6"
                            style={{ color: 'var(--text-muted-color)' }}
                        >
                            Não foi possível processar sua confirmação. Por favor, entre em contato
                            com o suporte.
                        </p>
                    </div>
                </section>
            </main>
        );
    }

    return (
        <main className="flex min-h-[100dvh] md:min-h-[calc(100dvh+4rem)] items-center justify-center md:mt-[-4rem] md:ml-[-4.5rem] lg:ml-[-4.5rem] bg-primary-light">
            <section className="w-4/5 max-w-2xl rounded-2xl bg-white p-9 lg:p-14">
                <div className="w-full flex flex-col items-center text-center">
                    <div className="mb-6">
                        <SuccessCheckmark size="md" />
                    </div>

                    <h1
                        className="text-3xl font-bold lg:text-5xl mb-4"
                        style={{ color: 'var(--text-strong-color)' }}
                    >
                        Consulta confirmada com sucesso!
                    </h1>
                </div>
            </section>
        </main>
    );
}
