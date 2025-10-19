'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState, useRef } from 'react'
import { useNavigation } from '@/hooks/use-navigation'

function LoadingSpinner() {
    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center animate-in fade-in duration-100">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                <p className="text-sm text-gray-600">Carregando...</p>
            </div>
        </div>
    )
}

export function PageTransition({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const [displayChildren, setDisplayChildren] = useState(children)
    const [showContent, setShowContent] = useState(true)
    const [isLoading, setIsLoading] = useState(false)
    const previousPathname = useRef(pathname)
    const { isNavigating, finishNavigation } = useNavigation()

    useEffect(() => {
        if (previousPathname.current !== pathname) {
            const transitionTimer = setTimeout(() => {
                setDisplayChildren(children)
                setIsLoading(false)
                finishNavigation()
                
                requestAnimationFrame(() => {
                    setShowContent(true)
                })
            }, 100)

            previousPathname.current = pathname
            return () => clearTimeout(transitionTimer)
        }
    }, [pathname, children, finishNavigation])

    useEffect(() => {
        if (isNavigating && !isLoading) {
            setShowContent(false)
            setIsLoading(true)
        }
    }, [isNavigating, isLoading])

    if (isLoading || isNavigating) {
        return <LoadingSpinner />
    }

    return (
        <div className={`transition-all duration-200 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
            {displayChildren}
        </div>
    )
}