'use client';

import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/hooks/use-auth';
import { useSmartNavigation } from '@/hooks/use-navigation';
import { usePrefetch } from '@/hooks/use-prefetch';
import { useUserData } from '@/hooks/use-user-data';
import { api } from '@/lib/axios';
import { getUserInitials } from '@/utils/getUserInitials';
import { useQueryClient } from '@tanstack/react-query';
import {
    Calendar,
    ChevronRight,
    Heart,
    Info,
    LibraryBig,
    LogOut,
    PanelLeftCloseIcon,
    PanelRightCloseIcon,
    Users,
    ClipboardList,
    FileText,
    BarChart3
} from 'lucide-react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { UsersThree } from 'phosphor-react';
import { useEffect, useState } from 'react';
import { MdCategory } from 'react-icons/md';
import { toast } from 'sonner';

type NavigationItem = {
    title: string;
    description: string;
    url: string;
    icon: React.ElementType;
    roles: string[];
};

const navigationItems: NavigationItem[] = [
    {
        title: 'Serviços',
        description: 'Agende consultas e serviços',
        url: '/servicos',
        icon: Heart,
        roles: ['ADMIN', 'NURSE', 'PATIENT'],
    },
    {
        title: 'Conteúdos educacionais',
        description: 'Visualize conteúdos educacionais',
        url: '/conteudos-educacionais',
        icon: LibraryBig,
        roles: ['ADMIN', 'NURSE', 'PATIENT'],
    },
    {
        title: 'Gerenciar Categorias',
        description: 'Administrar categorias',
        url: '/categorias',
        icon: MdCategory,
        roles: ['ADMIN'],
    },
    {
        title: 'Gerenciar Enfermeiras',
        description: 'Aprovar ou rejeitar enfermeiras',
        url: '/profissionais',
        icon: Users,
        roles: ['ADMIN'],
    },
    {
        title: 'Calendário',
        description: 'Visualize suas consultas',
        url: '/calendario',
        icon: Calendar,
        roles: ['NURSE', 'PATIENT'],
    },
    {
        title: 'Prontuários',
        description: 'Gerencie prontuários das pacientes',
        url: '/prontuarios',
        icon: ClipboardList,
        roles: ['NURSE', 'PATIENT'],
    },
    {
        title: 'Relatório Mensal',
        description: 'Gerar relatórios de consultas',
        url: '/relatorio-mensal',
        icon: FileText,
        roles: ['NURSE'],
    },
    {
        title: 'Métricas',
        description: 'Visualizar estatísticas e desempenho',
        url: '/metricas',
        icon: BarChart3,
        roles: ['NURSE'],
    },
    {
        title: 'Profissionais',
        description: 'Ver a equipe da Gestar+',
        url: '/profissionais',
        icon: UsersThree,
        roles: ['NURSE', 'PATIENT'],
    },
    {
        title: 'Registrar paciente',
        description: 'Registrar paciente (pela enfermeira)',
        url: '/cadastro-paciente',
        icon: Users,
        roles: ['NURSE'],
    },
    {
        title: 'Sobre',
        description: 'Informações sobre nós',
        url: '/sobre',
        icon: Info,
        roles: ['ADMIN', 'NURSE', 'PATIENT'],
    },
];

export function NavBar() {
    const { user, logout } = useAuth();
    const { userData } = useUserData();
    const { prefetchRoute } = usePrefetch();
    const queryClient = useQueryClient();
    const { navigateTo } = useSmartNavigation();
    const router = useRouter();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [tooltipKey, setTooltipKey] = useState(0);
    const [showMobileButton, setShowMobileButton] = useState(true);
    const [isMobile, setIsMobile] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    useEffect(() => {
        setIsClient(true);

        const checkMobile = () => {
            setIsMobile(window.innerWidth < 640);
        };

        checkMobile();
        window.addEventListener('resize', checkMobile);

        const savedState = localStorage.getItem('sidebar-open');
        if (savedState !== null) {
            const isOpen = JSON.parse(savedState);
            setOpen(isOpen);
            if (isOpen) {
                setShowMobileButton(false);
            }
        }

        return () => window.removeEventListener('resize', checkMobile);
    }, []);

    useEffect(() => {
        if (isClient) {
            localStorage.setItem('sidebar-open', JSON.stringify(open));
        }
    }, [open, isClient]);

    useEffect(() => {
        setTooltipKey((prev) => prev + 1);
    }, [pathname]);

    if (!user) {
        return null;
    }

    const hideSidebar =
        pathname === '/login' ||
        pathname.startsWith('/cadastro-enfermeira') ||
        pathname.startsWith('/cadastro-paciente');

    if (hideSidebar) {
        return null;
    }

    const filteredNavigationItems = navigationItems.filter((item) =>
        user?.role ? item.roles.includes(user.role) : false
    );

    const handleLogout = async () => {
        if (isLoggingOut) return;

        try {
            setIsLoggingOut(true);

            queryClient.clear();
            await api.post('/auth/logout', {}, { withCredentials: true });

            logout();

            router.replace('/');
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
            queryClient.clear();
            logout();
            router.replace('/login');
        } finally {
            setIsLoggingOut(false);
        }
    };

    const getProfileUrl = () => {
        if (user?.role === 'NURSE') return '/perfil-enfermeira';
        if (user?.role === 'PATIENT') return '/perfil-paciente';
        return '/';
    };

    const currentUserData = {
        name: userData?.name || user?.name || 'Usuário',
        imageUrl: userData?.imageUrl,
    };

    return (
        <>
            {!open && (
                <Button
                    onClick={() => {
                        setOpen(true);
                        setShowMobileButton(false);
                    }}
                    className="fixed top-4 left-4 z-40 w-12 h-12 p-0 flex items-center justify-center bg-white border shadow-md sm:hidden hover:bg-purple-100 animate-in fade-in duration-100"
                    variant={'ghost'}
                >
                    <ChevronRight size={20} className="text-primary-dark" />
                </Button>
            )}

            {open && isMobile && (
                <div
                    onClick={() => {
                        setOpen(false);
                        setShowMobileButton(true);
                    }}
                    className="fixed top-0 left-0 h-full w-full z-20 bg-black/20 sm:hidden"
                ></div>
            )}

            <nav
                className={`bg-white top-0 fixed border-r flex flex-col gap-2 p-4 h-full transition-all duration-300 ease-in-out
                ${
                    isMobile
                        ? `z-30 ${open ? 'w-72' : 'w-20'} ${open ? 'translate-x-0' : '-translate-x-full'}`
                        : `z-20 ${open ? 'w-72 translate-x-0' : 'w-20 translate-x-0'}`
                }`}
            >
                {/* Logo Section - Fixed */}
                <div className="flex-shrink-0">
                    <Tooltip key={`logo-${tooltipKey}`}>
                        <TooltipTrigger asChild>
                            <Button
                                onClick={() => {
                                    navigateTo('/');
                                    if (isMobile) {
                                        setOpen(false);
                                        setShowMobileButton(true);
                                    }
                                }}
                                onMouseEnter={() => prefetchRoute('/')}
                                className="cursor-pointer flex items-center mb-4 gap-3 h-12 overflow-hidden w-full justify-start p-0 bg-transparent hover:bg-purple-100"
                                variant={'ghost'}
                            >
                                <Image
                                    src="/GestarMaisLogo.png"
                                    alt="Logo Gestar+"
                                    width={64}
                                    height={64}
                                    priority={true}
                                />
                                <div className={`flex flex-col whitespace-nowrap transition-all duration-300 ease-in-out overflow-hidden ${open ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0'}`}>
                                    <h1 className="text-lg font-bold text-primary-dark">Gestar+</h1>
                                    <p className="text-xs text-primary-dark">Cuidando de você</p>
                                </div>
                            </Button>
                        </TooltipTrigger>
                        {!open && (
                            <TooltipContent className="bg-primary" side={'right'}>
                                <p>Gestar+</p>
                            </TooltipContent>
                        )}
                    </Tooltip>
                    
                    {/* Toggle Button */}
                    <Tooltip key={`toggle-${tooltipKey}`}>
                        <TooltipTrigger asChild>
                            <Button
                                className="cursor-pointer mb-4 w-12 h-12 p-0 flex items-center justify-center bg-transparent hover:bg-purple-100"
                                onClick={() => {
                                    const newOpenState = !open;
                                    setOpen(newOpenState);
                                    setTooltipKey((prev) => prev + 1);

                                    if (isMobile) {
                                        if (!newOpenState) {
                                            setShowMobileButton(true);
                                        }
                                    }
                                }}
                                variant={'ghost'}
                            >
                                {open ? (
                                    <PanelLeftCloseIcon className="text-primary-dark" />
                                ) : (
                                    <PanelRightCloseIcon size={20} className="text-primary-dark" />
                                )}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent className="bg-primary" side={'right'}>
                            <p>{open ? 'Fechar' : 'Abrir'} menu</p>
                        </TooltipContent>
                    </Tooltip>
                </div>

                {/* Navigation Items - Scrollable */}
                <div 
                    className="flex flex-col gap-2 flex-1 overflow-y-auto overflow-x-hidden min-h-0 -mr-4 pr-4"
                    style={{
                        scrollbarWidth: 'thin',
                        scrollbarColor: '#E9D5FF #ffffff',
                    }}
                >
                    <style jsx>{`
                        div::-webkit-scrollbar {
                            width: 6px;
                        }
                        div::-webkit-scrollbar-track {
                            background: transparent;
                        }
                        div::-webkit-scrollbar-thumb {
                            background: #E9D5FF;
                            border-radius: 3px;
                        }
                        div::-webkit-scrollbar-thumb:hover {
                            background: #C084FC;
                        }
                    `}</style>
                    <div
                        className={`text-xs font-semibold tracking-wide uppercase px-2 mb-2 whitespace-nowrap overflow-hidden transition-all duration-300 ease-in-out ${open ? 'translate-x-0 opacity-100' : '-translate-x-full opacity-0'}`}
                        style={{ color: '#9CA3AF' }}
                    >
                        NAVEGAÇÃO
                    </div>

                    {filteredNavigationItems.map((item) => {
                        const IconComponent = item.icon;
                        const isActive = item.url === pathname;

                        return (
                            <Tooltip key={`${item.url}-${tooltipKey}`}>
                                <TooltipTrigger asChild>
                                    <Button
                                        className={`hover:bg-purple-100 text-primary-dark hover:text-primary-dark cursor-pointer h-12 p-0 flex items-center justify-start overflow-visible ${isActive ? 'bg-purple-100' : 'bg-transparent'}`}
                                        onMouseEnter={() => prefetchRoute(item.url)}
                                        onClick={() => {
                                            navigateTo(item.url);
                                            if (isMobile) {
                                                setOpen(false);
                                                setShowMobileButton(true);
                                            }
                                        }}
                                        variant={'ghost'}
                                        style={{ width: 'calc(100% + 16px)', marginRight: '-16px' }}
                                    >
                                        <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                                            <IconComponent size={20} />
                                        </div>
                                        <div className={`text-left whitespace-nowrap pr-3 transition-all duration-300 ease-in-out overflow-hidden ${open ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0'}`}>
                                            <div>{item.title}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {item.description}
                                            </div>
                                        </div>
                                    </Button>
                                </TooltipTrigger>
                                {!open && (
                                    <TooltipContent className="bg-primary" side={'right'}>
                                        <p>{item.title}</p>
                                    </TooltipContent>
                                )}
                            </Tooltip>
                        );
                    })}
                </div>

                {/* Profile & Logout Section - Fixed */}
                <div className="flex-shrink-0 pt-4 border-t flex flex-col gap-2">
                    {user.role !== 'ADMIN' && (
                        <Tooltip key={`profile-${tooltipKey}`}>
                            <TooltipTrigger asChild>
                                <Button
                                    onClick={() => {
                                        navigateTo(getProfileUrl());
                                    }}
                                    className="cursor-pointer bg-transparent hover:bg-purple-100 w-full h-12 p-0 flex items-center justify-start overflow-hidden"
                                    variant={'ghost'}
                                >
                                    <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                                        {currentUserData.imageUrl ? (
                                            <div className="w-8 h-8 relative overflow-hidden rounded-full bg-gray-200">
                                                <Image
                                                    src={currentUserData.imageUrl}
                                                    alt={currentUserData.name || 'Foto do perfil'}
                                                    fill
                                                    className="object-cover"
                                                    key={currentUserData.imageUrl}
                                                />
                                            </div>
                                        ) : (
                                            <div
                                                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium text-white"
                                                style={{ backgroundColor: '#C084FC' }}
                                            >
                                                {getUserInitials(currentUserData.name)}
                                            </div>
                                        )}
                                    </div>
                                    <span className={`font-medium whitespace-nowrap text-primary-dark pr-3 transition-all duration-300 ease-in-out overflow-hidden ${open ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0'}`}>
                                        {currentUserData.name}
                                    </span>
                                </Button>
                            </TooltipTrigger>
                            {!open && (
                                <TooltipContent className="bg-primary" side={'right'}>
                                    <p>
                                        {user?.role === 'NURSE'
                                            ? 'Perfil da Enfermeira'
                                            : user?.role === 'PATIENT'
                                              ? 'Perfil da Gestante'
                                              : 'Perfil'}
                                    </p>
                                </TooltipContent>
                            )}
                        </Tooltip>
                    )}

                    <Tooltip key={`logout-${tooltipKey}`}>
                        <TooltipTrigger asChild>
                            <Button
                                onClick={handleLogout}
                                disabled={isLoggingOut}
                                className={`w-full h-12 p-0 flex items-center justify-start overflow-hidden bg-transparent hover:bg-purple-100 ${isLoggingOut ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                variant={'ghost'}
                            >
                                <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
                                    {isLoggingOut ? (
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-dark"></div>
                                    ) : (
                                        <LogOut size={20} className="text-primary-dark" />
                                    )}
                                </div>
                                <span className={`whitespace-nowrap text-primary-dark pr-3 transition-all duration-300 ease-in-out overflow-hidden ${open ? 'opacity-100 max-w-full' : 'opacity-0 max-w-0'}`}>
                                    {isLoggingOut ? 'Saindo...' : 'Sair'}
                                </span>
                            </Button>
                        </TooltipTrigger>
                        {!open && (
                            <TooltipContent className="bg-primary" side={'right'}>
                                <p>Sair</p>
                            </TooltipContent>
                        )}
                    </Tooltip>
                </div>
            </nav>
        </>
    );
}
