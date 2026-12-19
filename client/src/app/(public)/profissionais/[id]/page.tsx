'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/axios';
import { toast } from 'sonner';
import { NurseProfile } from '../_components/NurseProfile';
import { RatingGrid } from '../_components/RatingGrid';
import { UserData } from '@/hooks/use-user-data';

export default function ProfessionalPage() {
    const params = useParams();
    const id = params?.id as string | undefined;
    const [nurse, setNurse] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        let mounted = true;
        setLoading(true);
        (async () => {
            try {
                const res = await api.get(`/users/${id}`);
                if (mounted) setNurse(res.data);
            } catch (err) {
                console.error('Erro ao buscar enfermeira:', err);
                toast.error('Não foi possível carregar os dados do profissional.');
            } finally {
                if (mounted) setLoading(false);
            }
        })();

        return () => {
            mounted = false;
        };
    }, [id]);

    return (
        <div className="min-h-screen bg-gray-50 pt-16 pl-0 sm:pt-0">
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl">
                    {loading ? (
                        <div>Carregando...</div>
                    ) : nurse ? (
                        <NurseProfile nurse={nurse} />
                    ) : (
                        <div>Profissional não encontrado</div>
                    )}
                </div>
            </div>
            {nurse && (
                <div>
                    <RatingGrid nurse={nurse} />
                </div>
            )}
        </div>
    );
}
