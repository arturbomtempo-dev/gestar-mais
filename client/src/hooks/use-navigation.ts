'use client';

import { createContext, useContext } from 'react';
import { usePathname, useRouter } from 'next/navigation';

interface NavigationContextType {
    isNavigating: boolean;
    startNavigation: () => void;
    finishNavigation: () => void;
    navigateToPage: (href: string) => void;
}

// Context para controlar loading globalmente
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

// Hook para navegação inteligente (sem loading se já estiver na página)
export function useSmartNavigation() {
    const { startNavigation } = useNavigation();
    const pathname = usePathname();
    const router = useRouter();

    const handleNavigation = (e: React.MouseEvent, targetHref: string) => {
        e.preventDefault();

        // Se já estiver na página de destino, não faz nada
        if (pathname === targetHref) {
            return;
        }

        startNavigation();
        router.push(targetHref);
    };

    const navigateTo = (targetHref: string) => {
        // Se já estiver na página de destino, não faz nada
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
