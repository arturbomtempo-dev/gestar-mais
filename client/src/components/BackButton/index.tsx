'use client';

import { useNavigation } from '@/hooks/use-navigation';
import { useRouter } from 'next/navigation';
import { FaArrowLeftLong } from 'react-icons/fa6';

type BackButtonProps = {
    text?: string;
    needLoading?: true;
    redirectTo?: string;
};

export function BackButton({ text, needLoading, redirectTo }: BackButtonProps) {
    const { startNavigation } = useNavigation();
    const router = useRouter();

    const handleClick = () => {
        if (needLoading) {
            startNavigation();
        }

        if (redirectTo) {
            router.push(redirectTo);
        } else {
            router.back();
        }
    };

    return (
        <button
            onClick={handleClick}
            className="mb-6 px-0 py-0 bg-transparent hover:bg-transparent text-primary-dark flex cursor-pointer items-center gap-2 text-sm lg:text-base group"
        >
            <FaArrowLeftLong className="transition-transform duration-300 ease-out group-hover:-translate-x-1" />
            <span className="border-b-2 border-transparent transition-colors duration-300 ease-out group-hover:border-primary-dark">
                {text ?? 'Voltar'}
            </span>
        </button>
    );
}
