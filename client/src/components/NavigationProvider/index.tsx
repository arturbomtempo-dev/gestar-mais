'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { NavigationContext } from '@/hooks/use-navigation'

export function NavigationProvider({ children }: { children: React.ReactNode }) {
    const [isNavigating, setIsNavigating] = useState(false)
    const pathname = usePathname()
    const router = useRouter()
    
    const startNavigation = () => setIsNavigating(true)
    const finishNavigation = () => setIsNavigating(false)
    
    const navigateToPage = (href: string) => {
        // Se já estiver na página de destino, não faz nada
        if (pathname === href) {
            return
        }
        
        startNavigation()
        router.push(href)
    }
    
    // Auto-finish navigation quando pathname mudar
    useEffect(() => {
        if (isNavigating) {
            const timer = setTimeout(() => {
                setIsNavigating(false)
            }, 300)
            
            return () => clearTimeout(timer)
        }
    }, [pathname, isNavigating])
    
    // Anti-loading infinito - refresh se página compilou mas loading não saiu
    useEffect(() => {
        if (isNavigating) {
            const loadingTimeout = setTimeout(() => {
                if (document.readyState === 'complete' && !document.hidden) {
                    window.location.reload()
                }
            }, 5000)
            
            return () => clearTimeout(loadingTimeout)
        }
    }, [isNavigating])
    
    return (
        <NavigationContext.Provider value={{ isNavigating, startNavigation, finishNavigation, navigateToPage }}>
            {children}
        </NavigationContext.Provider>
    )
}