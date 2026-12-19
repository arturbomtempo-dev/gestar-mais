import { Rating } from '@/hooks/use-rating';
import { UserData } from '@/hooks/use-user-data';
import { api } from '@/lib/axios';
import { getUserInitials } from '@/utils/getUserInitials';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { RatingStars } from '@/components/RatingStars';

type RatingCardProps = {
    rating: Rating;
};

export function RatingCard({ rating }: RatingCardProps) {
    const [patient, setPatient] = useState<UserData | null>(null);

    const getPatient = async (id: string) => {
        try {
            const response = await api.get(`/users/${id}`);
            return response.data;
        } catch (error) {
            console.error('Erro ao buscar paciente:', error);
            return null;
        }
    };

    useEffect(() => {
        getPatient(rating.patientId).then(setPatient);
    }, [rating.patientId]);

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-start gap-3 mb-3">
                <div className="flex-shrink-0">
                    {patient?.imageUrl ? (
                        <div className="relative h-12 w-12 rounded-full overflow-hidden">
                            <Image
                                src={patient.imageUrl}
                                alt={patient.name || 'Paciente'}
                                fill
                                className="object-cover"
                            />
                        </div>
                    ) : (
                        <div
                            className="rounded-full h-12 w-12 flex items-center justify-center text-white font-bold text-sm"
                            style={{ backgroundColor: '#C084FC' }}
                        >
                            {patient?.name ? getUserInitials(patient.name) : '?'}
                        </div>
                    )}
                </div>
                <div className="flex flex-col gap-1">
                    <p className="font-medium text-sm text-gray-900">
                        {patient?.name || 'Carregando...'}
                    </p>
                    <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                            <RatingStars score={rating.score} size={16} />
                        </div>
                        <span className="text-sm text-gray-600">({rating.score}/5)</span>
                    </div>
                    <div className="text-xs text-gray-500">
                        {new Date(rating.createdAt).toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                        })}
                    </div>
                </div>
            </div>

            <p className="text-gray-700 text-sm leading-relaxed mt-2">
                {rating.comment !== null ? `"${rating.comment}"` : 'Comentario não fornecido'}
            </p>
        </div>
    );
}
