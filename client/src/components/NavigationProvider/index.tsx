'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { NavigationContext } from '@/hooks/use-navigation';

export function NavigationProvider({ children }: { children: React.ReactNode }) {
    const [isNavigating, setIsNavigating] = useState(false);
    const pathname = usePathname();
    const router = useRouter();

    const startNavigation = () => setIsNavigating(true);
    const finishNavigation = () => setIsNavigating(false);

    const navigateToPage = (href: string) => {
        if (pathname === href) {
            return;
        }

        startNavigation();
        router.push(href);
    };

    const [previousPathname, setPreviousPathname] = useState(pathname);
    if (previousPathname !== pathname) {
        setPreviousPathname(pathname);
        setIsNavigating(false);
    }

    return (
        <NavigationContext.Provider
            value={{ isNavigating, startNavigation, finishNavigation, navigateToPage }}
        >
            {children}
        </NavigationContext.Provider>
    );
}
