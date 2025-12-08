import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/axios';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface RatingModalProps {
    appointment: {
        nurseId: string;
        patientId: string;
        id: string;
    };
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

export function RatingModal({ isOpen, appointment, onClose, onSuccess }: RatingModalProps) {
    const [rating, setRating] = useState(0);
    const [hoveredRating, setHoveredRating] = useState(0);
    const [comment, setComment] = useState('');

    const handleRatingClick = (value: number) => {
        setRating(value);
    };

    const handleSubmit = async () => {
        try {
            const ratingData = {
                appointmentId: appointment.id,
                nurseId: appointment.nurseId,
                patientId: appointment.patientId,
                score: rating,
                comment: comment.trim() === '' ? undefined : comment,
            };

            await api.post('/rating', ratingData, {
                headers: {
                    'Content-Type': 'application/json',
                },
                withCredentials: true,
            });
            toast.success('Avaliação enviada com sucesso!', {
                description: 'Obrigado por avaliar a consulta.',
            });
            if (onSuccess) {
                onSuccess();
            }
            onClose();
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string } } };
            if (err.response?.data?.message) {
                toast.error(`Erro: ${err.response.data.message}`);
            } else {
                toast.error('Erro inesperado. Tente novamente.');
            }
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent
                className="gap-0"
                onInteractOutside={(e) => e.preventDefault()}
                onEscapeKeyDown={(e) => e.preventDefault()}
                onPointerDownOutside={(e) => e.preventDefault()}
            >
                <DialogTitle>Avalie a consulta</DialogTitle>

                <div className="flex justify-center gap-3 my-6">
                    {[1, 2, 3, 4, 5].map((star) => {
                        const isFilled = star <= rating;
                        const isHovered = star <= hoveredRating && hoveredRating > 0;
                        const isLastSelected = star === rating;
                        return (
                            <Button
                                key={star}
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRatingClick(star)}
                                onMouseEnter={() => setHoveredRating(star)}
                                onMouseLeave={() => setHoveredRating(0)}
                                className="relative transition-all duration-200 hover:scale-110 focus:outline-none p-2 cursor-pointer h-auto w-auto hover:bg-transparent active:scale-90"
                            >
                                {isLastSelected && (
                                    <div
                                        className="absolute inset-0 border-yellow-400"
                                        style={{ padding: '2px' }}
                                    />
                                )}
                                <Star
                                    className="size-12 transition-all duration-200"
                                    fill={isFilled || isHovered ? '#FCD34D' : 'none'}
                                    stroke={isFilled || isHovered ? '#FCD34D' : 'currentColor'}
                                    strokeWidth={isLastSelected ? 3.5 : 2}
                                    style={{
                                        transition:
                                            'fill 0.15s ease-in-out, stroke 0.15s ease-in-out, stroke-width 0.15s ease-in-out',
                                        filter: isLastSelected
                                            ? 'drop-shadow(0 0 10px rgba(252, 211, 77, 0.9))'
                                            : 'none',
                                    }}
                                />
                            </Button>
                        );
                    })}
                </div>

                <DialogHeader className="mt-2">
                    Deixe o seu comentário ou sugestão(Opcional)
                </DialogHeader>
                <Textarea
                    className="mt-2"
                    placeholder="Avalie como foi sua consulta"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                />
                <DialogFooter className="mt-4">
                    <Button onClick={handleSubmit} disabled={rating === 0}>
                        Avaliar
                        <Star className="size-4" />
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
