'use client';

import { NavigationProvider } from '@/components/NavigationProvider';
import { PageTransition } from '@/components/PageTransition';
import { PublicHeader } from '@/components/PublicHeader';
import { Footer } from '@/components/Footer';
import { NavBar } from '@/components/NavBar';
import { AuthContext } from '@/contexts/AuthContext';
import { ProfileProvider } from '@/contexts/ProfileContext';
import { usePathname } from 'next/navigation';
import { useContext, useEffect, useState } from 'react';

export function AppLayout({ children }: { children: React.ReactNode }) {
    const authContext = useContext(AuthContext);
    const [showContent, setShowContent] = useState(false);
    const pathname = usePathname();

    const { user, loading } = authContext || { user: null, loading: true };

    useEffect(() => {
        if (!loading) {
            const timer = setTimeout(() => setShowContent(true), 50);
            return () => clearTimeout(timer);
        }
    }, [loading]);

    if (!authContext) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    const noHeaderPages = [
        '/login',
        '/cadastro-paciente',
        '/cadastro-enfermeira',
        '/esqueceu-senha',
        '/redefinir-senha',
        '/confirmacao-consulta',
    ];
    const shouldShowHeader = !noHeaderPages.includes(pathname);

    const shouldShowFooter = !user;

    if (loading || !showContent) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <NavigationProvider>
            <ProfileProvider>
                <div className="min-h-screen flex flex-col transition-all duration-300 ease-in-out">
                    {shouldShowHeader && (
                        <div
                            className={`transition-all duration-200 ${showContent ? 'opacity-100' : 'opacity-0'}`}
                        >
                            {user ? <NavBar /> : <PublicHeader />}
                        </div>
                    )}

                    <main
                        className={`flex-1 transition-all duration-300 ease-in-out ${
                            shouldShowHeader ? (user ? 'sm:ml-20' : 'pt-16') : ''
                        } ${showContent ? 'opacity-100' : 'opacity-0'}`}
                    >
                        <PageTransition>{children}</PageTransition>
                    </main>

                    {shouldShowFooter && (
                        <div
                            className={`transition-all duration-200 ${showContent ? 'opacity-100' : 'opacity-0'}`}
                        >
                            <Footer />
                        </div>
                    )}
                </div>
            </ProfileProvider>
        </NavigationProvider>
    );
}
