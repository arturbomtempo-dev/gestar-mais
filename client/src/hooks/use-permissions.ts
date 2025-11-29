'use client';

import { useAuth } from '@/hooks/use-auth';
import { useMemo } from 'react';

type Role = 'ADMIN' | 'NURSE' | 'PATIENT';

export function usePermissions() {
    const { user, loading } = useAuth();

    const permissions = useMemo(() => {
        const userRole = user?.role as Role | undefined;

        return {
            isAuthenticated: !!user,
            isLoading: loading,
            role: userRole,
            isAdmin: userRole === 'ADMIN',
            isNurse: userRole === 'NURSE',
            isPatient: userRole === 'PATIENT',
            hasAnyRole: (roles: Role[]): boolean => {
                if (!userRole) return false;
                return roles.includes(userRole);
            },
            hasAllRoles: (roles: Role[]): boolean => {
                if (!userRole) return false;
                if (userRole === 'ADMIN') return true;
                return roles.every((role) => role === userRole);
            },
            hasPermission: (role: Role): boolean => {
                if (!userRole) return false;
                if (userRole === 'ADMIN') return true;
                return userRole === role;
            },
            isOwner: (ownerId: string): boolean => {
                if (!user) return false;
                if (userRole === 'ADMIN') return true;
                return user.sub === ownerId;
            },
            canEdit: (ownerId: string): boolean => {
                if (!user) return false;
                if (userRole === 'ADMIN') return true;
                return user.sub === ownerId;
            },
            canDelete: (ownerId: string): boolean => {
                if (!user) return false;
                if (userRole === 'ADMIN') return true;
                return user.sub === ownerId;
            },
        };
    }, [user, loading]);

    return permissions;
}

export function useIsAuthenticated(): boolean {
    const { isAuthenticated } = usePermissions();
    return isAuthenticated;
}

export function useIsAdmin(): boolean {
    const { isAdmin } = usePermissions();
    return isAdmin;
}

export function useIsNurse(): boolean {
    const { isNurse } = usePermissions();
    return isNurse;
}

export function useIsPatient(): boolean {
    const { isPatient } = usePermissions();
    return isPatient;
}
