'use client';

import { useAuth } from '@/hooks/use-auth';
import { useSmartNavigation } from '@/hooks/use-navigation';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { HiMenu, HiX } from 'react-icons/hi';

type NavigationItem = {
    label: string;
    href: string;
};

const navigationItems: NavigationItem[] = [
    {
        label: 'Home',
        href: '/',
    },
    {
        label: 'Sobre',
        href: '/sobre',
    },
    {
        label: 'Serviços',
        href: '/servicos',
    },
    {
        label: 'Conteúdos Educacionais',
        href: '/conteudos-educacionais',
    },
];

const authItems: NavigationItem[] = [
    {
        label: 'Cadastro Enfermeira',
        href: '/cadastro-enfermeira',
    },
    {
        label: 'Cadastro Paciente',
        href: '/cadastro-paciente',
    },
    {
        label: 'Login',
        href: '/login',
    },
];

export default function PublicHeader() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const { user } = useAuth();
    const { handleNavigation } = useSmartNavigation();

    // Páginas onde não deve aparecer nenhum header
    const noHeaderPages = ['/login', '/cadastro-paciente', '/cadastro-enfermeira'];

    // Se estiver em uma página que não deve ter header, não renderiza nada
    if (noHeaderPages.includes(pathname)) {
        return null;
    }

    // Se o usuário estiver logado, não renderiza o header público
    if (user) {
        return null;
    }

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const isActiveLink = (href: string) => {
        if (href === '/') {
            return pathname === '/';
        }
        return pathname.startsWith(href);
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link
                        href="/"
                        onClick={(e) => handleNavigation(e, '/')}
                        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                    >
                        <Image
                            src="/GestarMaisLogo.png"
                            alt="Logo Gestar+"
                            width={64}
                            height={64}
                            priority={true}
                        />
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold text-primary-dark">Gestar+</h1>
                            <p className="text-xs text-muted-foreground -mt-1">Cuidando de você</p>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-8">
                        {navigationItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={(e) => handleNavigation(e, item.href)}
                                className={cn(
                                    'text-sm font-medium transition-colors hover:text-primary',
                                    isActiveLink(item.href) ? 'text-primary' : 'text-text-strong'
                                )}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Desktop Auth Buttons */}
                    <div className="hidden md:flex items-center gap-3">
                        {authItems.map((item) => {
                            const isLogin = item.href === '/login';
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => handleNavigation(e, item.href)}
                                    className={cn(
                                        'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                                        isLogin
                                            ? 'bg-primary text-white hover:bg-primary/90'
                                            : isActiveLink(item.href)
                                              ? 'bg-primary text-white'
                                              : 'bg-primary-light/20 text-primary-dark hover:bg-[var(--primary-light-color)]/30'
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={toggleMobileMenu}
                        className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-[var(--text-strong-color)] hover:bg-gray-100 transition-colors"
                    >
                        {isMobileMenuOpen ? (
                            <HiX className="w-6 h-6" />
                        ) : (
                            <HiMenu className="w-6 h-6" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden border-t border-gray-200 bg-white">
                    <div className="px-4 py-4 space-y-4">
                        {/* Navigation Links */}
                        <div className="space-y-2">
                            {navigationItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => {
                                        handleNavigation(e, item.href);
                                        setIsMobileMenuOpen(false);
                                    }}
                                    className={cn(
                                        'block px-3 py-2 text-base font-medium rounded-lg transition-colors',
                                        isActiveLink(item.href)
                                            ? 'bg-primary-light/20 text-primary'
                                            : 'text-red hover:bg-gray-100'
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>

                        {/* Auth Buttons */}
                        <div className="pt-4 border-t border-gray-200 space-y-2">
                            {authItems.map((item) => {
                                const isLogin = item.href === '/login';
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={(e) => {
                                            handleNavigation(e, item.href);
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className={cn(
                                            'block px-3 py-2 text-base font-medium rounded-lg transition-colors text-center',
                                            isLogin
                                                ? 'bg-primary text-white hover:bg-primary/90'
                                                : isActiveLink(item.href)
                                                  ? 'bg-primary text-white'
                                                  : 'bg-primary-light/20 text-primary-dark hover:bg-primary-light/30'
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
