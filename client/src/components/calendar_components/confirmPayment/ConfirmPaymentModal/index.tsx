import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { DialogFooter, DialogHeader } from '../../ui/dialog';
import { api } from '@/lib/axios';
import { useState } from 'react';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { asAxiosError } from '@/types/axios-error';

interface ConfirmPaymentModalProps {
    appointmentId: string | number;
    paymentConfirmed?: boolean;
    status?: string;
    onSuccess?: () => void;
}

export function ConfirmPaymentModal({
    appointmentId,
    paymentConfirmed,
    status,
    onSuccess,
}: ConfirmPaymentModalProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const updatePayment = async () => {
        try {
            setIsLoading(true);
            toast.loading('Confirmando pagamento...', { id: 'confirm-payment' });

            await api.patch(`/appointments/${appointmentId}/confirmPayment`);

            toast.dismiss('confirm-payment');
            toast.success('Pagamento confirmado com sucesso!');

            setIsOpen(false);

            if (onSuccess) {
                onSuccess();
            }
        } catch (error) {
            toast.dismiss('confirm-payment');

            const err = asAxiosError(error);

            if (err?.response?.status === 400) {
                const errorMsg = err.response.data?.message;

                if (typeof errorMsg === 'string') {
                    toast.error(
                        'O pagamento não pode ser confirmado, se a consulta foi cancelada ou não foi confirmada pela paciente'
                    );
                } else if (Array.isArray(errorMsg)) {
                    errorMsg.forEach((msg: string) => toast.error(msg));
                } else {
                    toast.error('Não foi possível confirmar o pagamento.');
                }
            } else if (err?.response?.data?.message) {
                const errorMsg = err.response.data.message;

                if (typeof errorMsg === 'string') {
                    toast.error(errorMsg);
                } else if (Array.isArray(errorMsg)) {
                    errorMsg.forEach((msg: string) => toast.error(msg));
                }
            } else {
                toast.error('Erro ao confirmar pagamento. Tente novamente.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const isButtonDisabled =
        isLoading || status === 'SCHEDULED' || status === 'CANCELLED' || paymentConfirmed;

    const getTooltipMessage = () => {
        if (paymentConfirmed) {
            return 'O pagamento já foi confirmado';
        }
        if (status === 'SCHEDULED') {
            return 'A consulta deve ser confirmada para poder aprovar o pagamento';
        }
    };

    const tooltipMessage = getTooltipMessage();

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <Tooltip>
                <TooltipTrigger asChild>
                    {isButtonDisabled ? (
                        <span className="inline-block">
                            <Button
                                className="hover:bg-hover cursor-not-allowed opacity-60"
                                disabled={true}
                            >
                                Confirmar pagamento
                            </Button>
                        </span>
                    ) : (
                        <DialogTrigger asChild>
                            <Button className="hover:bg-hover cursor-pointer">
                                Confirmar pagamento
                            </Button>
                        </DialogTrigger>
                    )}
                </TooltipTrigger>
                {tooltipMessage && status !== 'CANCELLED' && (
                    <TooltipContent className="bg-primary text-sm" side="bottom">
                        {tooltipMessage}
                    </TooltipContent>
                )}
            </Tooltip>
            <DialogContent className="[&>button]:hover:bg-primary [&>button]:hover:text-white [&>button]:transition [&>button]:ease-in-out [&>button]:duration [&>button]:rounded-md [&>button]:p-2 [&>button]:cursor-pointer">
                <DialogHeader>
                    <DialogTitle>Confirmar pagamento</DialogTitle>
                    <DialogDescription>
                        Você confirma que o pagamento foi realizado pela paciente?
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter>
                    <DialogClose asChild>
                        <Button
                            variant="outline"
                            className="cursor-pointer hover:bg-gray-200"
                            disabled={isLoading}
                        >
                            Cancelar
                        </Button>
                    </DialogClose>
                    <Button className="cursor-pointer hover:bg-hover" onClick={updatePayment}>
                        {isLoading ? 'Confirmando...' : 'Confirmar'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
