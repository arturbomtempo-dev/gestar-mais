'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type Role = 'ADMIN' | 'NURSE' | 'PATIENT' | 'NURSE_OR_PATIENT';

export function useProtectedRoute(allowedRoles?: Role[]) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;

        if (!user) {
            router.replace('/login');
            return;
        }

        if (allowedRoles && allowedRoles.length > 0) {
            const userRole = user.role;

            let hasPermission = false;

            if (allowedRoles.includes('NURSE_OR_PATIENT')) {
                hasPermission = userRole === 'NURSE' || userRole === 'PATIENT';
            } else {
                hasPermission = allowedRoles.includes(userRole as Role);
            }

            if (userRole === 'ADMIN') {
                hasPermission = true;
            }

            if (!hasPermission) {
                router.replace('/');
            }
        }
    }, [user, loading, router, allowedRoles]);

    return { user, loading };
}
