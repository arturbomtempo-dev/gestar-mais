'use client'

import { useState, useEffect } from 'react'
import { FiSidebar } from 'react-icons/fi'
import { FaRegHeart, FaArrowLeft } from 'react-icons/fa'
import { CiCalendar } from 'react-icons/ci'
import { LuClipboardList, LuInfo } from 'react-icons/lu'
import { IoChatbubbleOutline, IoMenu } from 'react-icons/io5'
import { MdLogout } from 'react-icons/md'
import { cn } from '@/lib/cn'
import { usePathname } from 'next/navigation'

const navigationItems = [
    {
        label: 'Serviços',
        description: 'Agende consultas e serviços',
        icon: FaRegHeart,
        href: '/servicos',
    },
    {
        label: 'Calendário',
        description: 'Visualize suas consultas',
        icon: CiCalendar,
        href: '/calendario',
    },
    {
        label: 'Minhas Consultas',
        description: 'Histórico de consultas',
        icon: LuClipboardList,
        href: '/consultas',
    },
    {
        label: 'Chat',
        description: 'Converse com a enfermeira',
        icon: IoChatbubbleOutline,
        href: '/chat',
    },
    {
        label: 'Sobre',
        description: 'Informações sobre nós',
        icon: LuInfo,
        href: '/sobre',
    },
]

export default function Sidebar() {
    const [isExpanded, setIsExpanded] = useState(false)
    const [showContent, setShowContent] = useState(false)
    const [isMobile, setIsMobile] = useState(false)
    const pathname = usePathname()
    const hideSidebar =
        pathname === '/login' ||
        pathname.startsWith('/cadastro-enfermeira') ||
        pathname.startsWith('/cadastro-paciente')

    const toggleSidebar = () => {
        setIsExpanded(!isExpanded)
    }

    // Detectar se é mobile
    useEffect(() => {
        const checkScreenSize = () => {
            setIsMobile(window.innerWidth < 768) // 768px é o breakpoint md do Tailwind
        }

        checkScreenSize()
        window.addEventListener('resize', checkScreenSize)

        return () => window.removeEventListener('resize', checkScreenSize)
    }, [])

    useEffect(() => {
        if (isExpanded && !isMobile) {
            const timer = setTimeout(() => {
                setShowContent(true)
            }, 200)
            return () => clearTimeout(timer)
        } else {
            setShowContent(false)
        }
    }, [isExpanded, isMobile])

    // Fechar sidebar quando clicar no overlay (mobile)
    const handleOverlayClick = () => {
        if (isMobile) {
            setIsExpanded(false)
        }
    }

    if (hideSidebar) {
        return null
    }

    // Navbar para mobile
    if (isMobile) {
        return (
            <>
                {/* Navbar superior mobile */}
                <nav className="border-border fixed top-0 right-0 left-0 z-40 flex h-16 items-center justify-between border-b bg-white px-4">
                    <button
                        onClick={toggleSidebar}
                        className="hover:bg-muted flex h-10 w-10 items-center justify-center rounded-lg transition-colors"
                        style={{ color: 'var(--primary-dark-color)' }}
                    ></button>

                    <div className="flex items-center">
                        <div
                            className="mr-2 flex h-8 w-8 items-center justify-center rounded-lg"
                            style={{ backgroundColor: 'var(--primary-light-color)' }}
                        >
                            <FaRegHeart className="text-sm text-white" />
                        </div>
                        <h1
                            className="text-lg font-bold"
                            style={{ color: 'var(--primary-dark-color)' }}
                        >
                            Gestar+
                        </h1>
                    </div>
                </nav>

                {/* Overlay */}
                {isExpanded && (
                    <div
                        className="fixed inset-0 z-40 backdrop-blur-xs"
                        onClick={handleOverlayClick}
                    />
                )}

                {/* Sidebar mobile */}
                <aside
                    className={cn(
                        'fixed top-0 left-0 z-50 h-screen bg-white transition-transform duration-300',
                        'border-border border-r',
                        isExpanded ? 'w-[85%] translate-x-0' : 'w-[85%] -translate-x-full'
                    )}
                >
                    <div className="flex h-full flex-col">
                        {/* Header da sidebar mobile com perfil e botão fechar */}
                        <div className="border-border flex items-center justify-between border-b p-4">
                            <button
                                className="hover:bg-muted flex items-center rounded-lg p-2 transition-colors"
                                style={{ color: 'var(--primary-dark-color)' }}
                            >
                                <div
                                    className="mr-3 flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium text-white"
                                    style={{ backgroundColor: 'var(--primary-light-color)' }}
                                >
                                    MA
                                </div>
                                <div className="text-left">
                                    <div className="font-medium">Milena Aparecida</div>
                                </div>
                            </button>

                            <button
                                onClick={toggleSidebar}
                                className="hover:bg-muted flex h-10 w-10 items-center justify-center rounded-lg transition-colors"
                                style={{ color: 'var(--primary-dark-color)' }}
                            >
                                <FaArrowLeft className="text-lg" />
                            </button>
                        </div>

                        {/* Navigation Section */}
                        <nav className="flex-1 overflow-y-auto px-4 pt-4">
                            <div className="mb-4">
                                <h2
                                    className="mb-3 text-xs font-semibold tracking-wide uppercase"
                                    style={{ color: 'var(--text-muted-color)' }}
                                >
                                    NAVEGAÇÃO
                                </h2>
                            </div>
                            <div className="space-y-2">
                                {navigationItems.map((item) => {
                                    const IconComponent = item.icon
                                    return (
                                        <button
                                            key={item.href}
                                            className="hover:bg-muted flex w-full items-center rounded-lg p-3 text-left transition-colors"
                                            style={{ color: 'var(--primary-dark-color)' }}
                                        >
                                            <IconComponent className="mr-3 flex-shrink-0 text-lg" />
                                            <div>
                                                <div className="font-medium">{item.label}</div>
                                                <div
                                                    className="text-xs"
                                                    style={{ color: 'var(--text-muted-color)' }}
                                                >
                                                    {item.description}
                                                </div>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        </nav>

                        {/* Logout button */}
                        <div className="border-border border-t p-4">
                            <button
                                className="hover:bg-muted flex w-full items-center rounded-lg p-3 transition-colors"
                                style={{ color: 'var(--primary-dark-color)' }}
                            >
                                <MdLogout className="mr-3 text-lg" />
                                <span>Sair</span>
                            </button>
                        </div>
                    </div>
                </aside>
            </>
        )
    }

    // Sidebar para desktop
    return (
        <aside
            className={cn(
                'fixed top-0 left-0 z-50 h-screen bg-white transition-all duration-300',
                'border-border border-r',
                isExpanded ? 'w-72' : 'w-[4.5rem]'
            )}
        >
            <div className="flex h-full flex-col">
                {/* Logo Section */}
                <div className="-mb-2 flex items-start justify-start p-4">
                    <div
                        className="flex h-10 w-10 items-center justify-center rounded-lg"
                        style={{ backgroundColor: 'var(--primary-light-color)' }}
                    >
                        <FaRegHeart className="text-lg text-white" />
                    </div>
                    {isExpanded && showContent && (
                        <div className="-mt-1.5 ml-3 flex flex-col justify-center">
                            <h1
                                className="mb-0 text-lg font-bold"
                                style={{ color: 'var(--primary-dark-color)' }}
                            >
                                Gestar+
                            </h1>
                            <p
                                style={{ color: 'var(--text-muted-color)' }}
                                className="mt-0 text-sm"
                            >
                                Cuidando de você
                            </p>
                        </div>
                    )}
                </div>

                {/* Toggle Button */}
                <div className="mb-3 px-4">
                    <button
                        onClick={toggleSidebar}
                        className={`flex h-10 ${isExpanded && showContent ? 'ml-auto w-10 items-center justify-center p-2' : 'w-full items-center justify-center'} hover:bg-muted rounded-lg transition-colors`}
                        style={{ color: 'var(--primary-dark-color)' }}
                    >
                        <FiSidebar className="text-lg" />
                    </button>
                </div>

                {/* Navigation Section */}
                <nav className="border-border -mt-1 flex-1 overflow-y-auto border-t border-b px-5 pt-3">
                    <div className="space-y-2">
                        {navigationItems.map((item) => {
                            const IconComponent = item.icon
                            return (
                                <button
                                    key={item.href}
                                    className="group hover:bg-muted mb-4 flex w-full items-center rounded-lg p-2 transition-colors"
                                    style={{ color: 'var(--primary-dark-color)' }}
                                >
                                    <IconComponent className="flex-shrink-0 text-lg" />
                                    {isExpanded && showContent && (
                                        <div className="ml-3 text-left">
                                            <div className="font-medium">{item.label}</div>
                                            <div
                                                className="text-xs"
                                                style={{ color: 'var(--text-muted-color)' }}
                                            >
                                                {item.description}
                                            </div>
                                        </div>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </nav>

                {/* Profile Section */}
                <div className="border-border border-t p-4">
                    <button
                        className="hover:bg-muted mb-2 flex w-full items-center rounded-lg p-1 transition-colors"
                        style={{ color: 'var(--primary-dark-color)' }}
                    >
                        <div
                            className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium text-white"
                            style={{ backgroundColor: 'var(--primary-light-color)' }}
                        >
                            MA
                        </div>
                        {isExpanded && showContent && (
                            <div className="ml-3 text-left">
                                <div className="font-medium">Milena Aparecida</div>
                            </div>
                        )}
                    </button>

                    <button
                        className="hover:bg-muted flex w-full items-center rounded-lg p-2 transition-colors"
                        style={{ color: 'var(--primary-dark-color)' }}
                    >
                        <MdLogout className="text-lg" />
                        {isExpanded && showContent && <span className="ml-3">Sair</span>}
                    </button>
                </div>
            </div>
        </aside>
    )
}
