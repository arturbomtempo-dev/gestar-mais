'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { useNavigation } from '@/hooks/use-navigation';

function LoadingSpinner() {
    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center animate-in fade-in duration-100">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                <p className="text-sm text-gray-600">Carregando...</p>
            </div>
        </div>
    );
}

export function PageTransition({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [displayChildren, setDisplayChildren] = useState(children);
    const previousPathname = useRef(pathname);
    const { isNavigating, finishNavigation } = useNavigation();

    useEffect(() => {
        if (previousPathname.current !== pathname) {
            finishNavigation();

            setDisplayChildren(children);
            previousPathname.current = pathname;
        }
    }, [pathname, children, finishNavigation]);

    if (isNavigating) {
        return <LoadingSpinner />;
    }

    return <>{displayChildren}</>;
}
