'use client';

import { usePermissions } from '@/hooks/use-permissions';
import { ReactNode } from 'react';

type Role = 'ADMIN' | 'NURSE' | 'PATIENT';

interface ProtectedProps {
    children: ReactNode;
    allowedRoles?: Role[];
    fallback?: ReactNode;
    hideOnUnauthorized?: boolean;
}

export function Protected({
    children,
    allowedRoles = [],
    fallback = null,
    hideOnUnauthorized = false,
}: ProtectedProps) {
    const { isAuthenticated, hasAnyRole, isLoading } = usePermissions();

    if (isLoading) {
        return null;
    }

    if (!isAuthenticated) {
        return hideOnUnauthorized ? null : <>{fallback}</>;
    }

    if (allowedRoles.length === 0) {
        return <>{children}</>;
    }

    const hasPermission = hasAnyRole(allowedRoles);

    if (!hasPermission) {
        return hideOnUnauthorized ? null : <>{fallback}</>;
    }

    return <>{children}</>;
}

interface AdminOnlyProps {
    children: ReactNode;
    fallback?: ReactNode;
    hideOnUnauthorized?: boolean;
}

export function AdminOnly({ children, fallback, hideOnUnauthorized }: AdminOnlyProps) {
    return (
        <Protected
            allowedRoles={['ADMIN']}
            fallback={fallback}
            hideOnUnauthorized={hideOnUnauthorized}
        >
            {children}
        </Protected>
    );
}

interface NurseOnlyProps {
    children: ReactNode;
    fallback?: ReactNode;
    hideOnUnauthorized?: boolean;
}

export function NurseOnly({ children, fallback, hideOnUnauthorized }: NurseOnlyProps) {
    return (
        <Protected
            allowedRoles={['NURSE']}
            fallback={fallback}
            hideOnUnauthorized={hideOnUnauthorized}
        >
            {children}
        </Protected>
    );
}

interface PatientOnlyProps {
    children: ReactNode;
    fallback?: ReactNode;
    hideOnUnauthorized?: boolean;
}

export function PatientOnly({ children, fallback, hideOnUnauthorized }: PatientOnlyProps) {
    return (
        <Protected
            allowedRoles={['PATIENT']}
            fallback={fallback}
            hideOnUnauthorized={hideOnUnauthorized}
        >
            {children}
        </Protected>
    );
}

interface AuthenticatedOnlyProps {
    children: ReactNode;
    fallback?: ReactNode;
    hideOnUnauthorized?: boolean;
}

export function AuthenticatedOnly({
    children,
    fallback,
    hideOnUnauthorized,
}: AuthenticatedOnlyProps) {
    return (
        <Protected allowedRoles={[]} fallback={fallback} hideOnUnauthorized={hideOnUnauthorized}>
            {children}
        </Protected>
    );
}

interface GuestOnlyProps {
    children: ReactNode;
    fallback?: ReactNode;
}

export function GuestOnly({ children, fallback = null }: GuestOnlyProps) {
    const { isAuthenticated, isLoading } = usePermissions();

    if (isLoading) {
        return null;
    }

    if (isAuthenticated) {
        return <>{fallback}</>;
    }

    return <>{children}</>;
}

interface OwnerOrAdminProps {
    children: ReactNode;
    ownerId: string;
    fallback?: ReactNode;
    hideOnUnauthorized?: boolean;
}

export function OwnerOrAdmin({
    children,
    ownerId,
    fallback = null,
    hideOnUnauthorized = false,
}: OwnerOrAdminProps) {
    const { canEdit, isLoading } = usePermissions();

    if (isLoading) {
        return null;
    }

    const hasPermission = canEdit(ownerId);

    if (!hasPermission) {
        return hideOnUnauthorized ? null : <>{fallback}</>;
    }

    return <>{children}</>;
}
