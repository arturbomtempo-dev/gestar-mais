'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useInvalidateUserData } from '@/hooks/use-user-data';
import { useQueryClient } from '@tanstack/react-query';

interface ProfileContextType {
    triggerProfileRefresh: () => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

interface ProfileProviderProps {
    children: ReactNode;
}

export function ProfileProvider({ children }: ProfileProviderProps) {
    const invalidateUserData = useInvalidateUserData();
    const queryClient = useQueryClient();

    const triggerProfileRefresh = () => {
        invalidateUserData();
        queryClient.invalidateQueries({
            predicate: (query) => Array.isArray(query.queryKey) && query.queryKey[0] === 'nurses',
        });
    };

    return (
        <ProfileContext.Provider value={{ triggerProfileRefresh }}>
            {children}
        </ProfileContext.Provider>
    );
}

export function useProfile() {
    const context = useContext(ProfileContext);
    if (context === undefined) {
        throw new Error('useProfile deve ser usado dentro de um ProfileProvider');
    }
    return context;
}
