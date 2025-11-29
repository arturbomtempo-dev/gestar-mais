'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { ComponentType, useEffect } from 'react';

type Role = 'ADMIN' | 'NURSE' | 'PATIENT';

interface WithAuthOptions {
    allowedRoles?: Role[];
    redirectTo?: string;
    redirectToRoleHome?: boolean;
}

export function withAuth<P extends object>(
    Component: ComponentType<P>,
    options: WithAuthOptions = {}
) {
    const { allowedRoles = [], redirectTo = '/login', redirectToRoleHome = true } = options;

    return function ProtectedComponent(props: P) {
        const { user, loading } = useAuth();
        const router = useRouter();

        useEffect(() => {
            if (loading) return;

            if (!user) {
                const currentPath = window.location.pathname;
                router.push(`${redirectTo}?redirect=${encodeURIComponent(currentPath)}`);
                return;
            }

            if (allowedRoles.length === 0) {
                return;
            }

            const userRole = user.role as Role;

            if (!allowedRoles.includes(userRole)) {
                if (redirectToRoleHome) {
                    const roleHomePage = getRoleHomePage(userRole);
                    router.push(roleHomePage);
                } else {
                    router.push(redirectTo);
                }
            }
        }, [user, loading, router]);

        if (loading) {
            return <LoadingScreen />;
        }

        if (!user) {
            return null;
        }

        if (allowedRoles.length > 0 && !allowedRoles.includes(user.role as Role)) {
            return null;
        }

        return <Component {...props} />;
    };
}

function getRoleHomePage(role: Role): string {
    switch (role) {
        case 'ADMIN':
            return '/categorias';
        case 'NURSE':
            return '/perfil-enfermeira';
        case 'PATIENT':
            return '/perfil-paciente';
        default:
            return '/';
    }
}

function LoadingScreen() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-muted">
            <div className="flex flex-col items-center gap-4">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">Verificando acesso...</p>
            </div>
        </div>
    );
}
