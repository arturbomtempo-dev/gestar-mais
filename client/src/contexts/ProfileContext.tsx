'use client'

import { createContext, useContext, ReactNode } from 'react'
import { useInvalidateUserData } from '@/hooks/use-user-data'

interface ProfileContextType {
  triggerProfileRefresh: () => void
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

interface ProfileProviderProps {
  children: ReactNode
}

export function ProfileProvider({ children }: ProfileProviderProps) {
  const invalidateUserData = useInvalidateUserData()

  const triggerProfileRefresh = () => {
    // Invalida cache do React Query ao invés de usar contador
    invalidateUserData()
  }

  return (
    <ProfileContext.Provider value={{ triggerProfileRefresh }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const context = useContext(ProfileContext)
  if (context === undefined) {
    throw new Error('useProfile deve ser usado dentro de um ProfileProvider')
  }
  return context
}