'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/axios';

type User = {
    name: string;
    email: string;
    role?: string;
    sub: string;
};

type AuthContextValue = {
    user: User | null;
    setUser: (u: User | null) => void;
    loading: boolean;
    logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    const logout = () => {
        setUser(null);
        document.cookie = 'access_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    };

    useEffect(() => {
        let mounted = true;

        (async () => {
            try {
                const resp = await api.get('/auth/me', { withCredentials: true });
                if (mounted && resp?.data) {
                    setUser(resp.data);
                }
            } catch (err) {
                if (mounted && pathname && !pathname.startsWith('/login')) {
                    setUser(null);
                }
            } finally {
                if (mounted) setLoading(false);
            }
        })();

        return () => {
            mounted = false;
        };
    }, [pathname]);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
