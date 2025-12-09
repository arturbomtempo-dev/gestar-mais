'use client';

import { useProtectedRoute } from '@/hooks/use-protected-route';

export default function SharedLayout({ children }: { children: React.ReactNode }) {
    const { loading } = useProtectedRoute(['NURSE_OR_PATIENT']);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return <>{children}</>;
}
