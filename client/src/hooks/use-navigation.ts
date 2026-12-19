'use client';

import { createContext, useContext } from 'react';
import { usePathname, useRouter } from 'next/navigation';

interface NavigationContextType {
    isNavigating: boolean;
    startNavigation: () => void;
    finishNavigation: () => void;
    navigateToPage: (href: string) => void;
}

const NavigationContext = createContext<NavigationContextType>({
    isNavigating: false,
    startNavigation: () => {},
    finishNavigation: () => {},
    navigateToPage: () => {},
});

export function useNavigation() {
    const context = useContext(NavigationContext);
    if (!context) {
        throw new Error('useNavigation deve ser usado dentro de NavigationProvider');
    }
    return context;
}

export function useSmartNavigation() {
    const { startNavigation } = useNavigation();
    const pathname = usePathname();
    const router = useRouter();

    const handleNavigation = (e: React.MouseEvent, targetHref: string) => {
        e.preventDefault();

        if (pathname === targetHref) {
            return;
        }

        startNavigation();
        router.push(targetHref);
    };

    const navigateTo = (targetHref: string) => {
        if (pathname === targetHref) {
            return;
        }

        startNavigation();
        router.push(targetHref);
    };

    return {
        handleNavigation,
        navigateTo,
        isCurrentPage: (targetHref: string) => pathname === targetHref,
    };
}

export { NavigationContext };
