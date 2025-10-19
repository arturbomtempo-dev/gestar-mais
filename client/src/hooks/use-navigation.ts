'use client'

import { createContext, useContext, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'

// Context para controlar loading globalmente
const NavigationContext = createContext({
    isNavigating: false,
    startNavigation: () => {},
    finishNavigation: () => {},
    navigateToPage: (href: string) => {}
})

export function useNavigation() {
    const context = useContext(NavigationContext)
    if (!context) {
        throw new Error('useNavigation deve ser usado dentro de NavigationProvider')
    }
    return context
}

// Hook para navegação inteligente (sem loading se já estiver na página)
export function useSmartNavigation() {
    const { startNavigation, navigateToPage } = useNavigation()
    const pathname = usePathname()
    const router = useRouter()
    
    const handleNavigation = (e: React.MouseEvent, href: string) => {
        e.preventDefault()
        
        // Se já estiver na página de destino, não faz nada
        if (pathname === href) {
            return
        }
        
        startNavigation()
        router.push(href)
    }
    
    const navigateTo = (href: string) => {
        // Se já estiver na página de destino, não faz nada
        if (pathname === href) {
            return
        }
        
        startNavigation()
        router.push(href)
    }
    
    return { handleNavigation, navigateTo, isCurrentPage: (href: string) => pathname === href }
}

export { NavigationContext }