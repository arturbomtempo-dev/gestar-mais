'use client';

import { usePathname } from 'next/navigation';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/axios';

type User = {
    id: string;
    name: string;
    email: string;
    role?: string;
};

type AuthContextValue = {
    user: User | null;
    setUser: (u: User | null) => void;
    loading: boolean;
    logout: () => void;
    isAuthenticated: boolean;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const pathname = usePathname();

    const logout = () => {
        setUser(null);
        if (typeof window !== 'undefined') {
            sessionStorage.removeItem('access_token');
            sessionStorage.removeItem('user');
        }
    };

    useEffect(() => {
        let mounted = true;

        (async () => {
            if (typeof window === 'undefined') {
                if (mounted) setLoading(false);
                return;
            }

            const token = sessionStorage.getItem('access_token');
            const savedUser = sessionStorage.getItem('user');

            if (token && savedUser) {
                try {
                    const userData = JSON.parse(savedUser);
                    if (mounted) {
                        setUser(userData);
                        setLoading(false);
                    }
                    return;
                } catch {}
            }

            // Se tem token mas não tem user, valida com API
            if (token) {
                try {
                    const resp = await api.get('/auth/me');
                    if (mounted && resp?.data) {
                        setUser(resp.data);
                        sessionStorage.setItem('user', JSON.stringify(resp.data));
                    }
                } catch {
                    if (mounted) {
                        setUser(null);
                        sessionStorage.removeItem('access_token');
                        sessionStorage.removeItem('user');
                    }
                }
            }

            if (mounted) setLoading(false);
        })();

        return () => {
            mounted = false;
        };
    }, [pathname]);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, logout, isAuthenticated: !!user }}>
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
