import Link from 'next/link';
import Image from 'next/image';
import { FaEnvelope, FaMapMarkerAlt, FaComments } from 'react-icons/fa';
import { useSmartNavigation } from '@/hooks/use-navigation';

export default function Footer() {
    const { handleNavigation } = useSmartNavigation();
    const currentYear = new Date().getFullYear();

    const footerLinks = {
        navegacao: [
            { label: 'Home', href: '/' },
            { label: 'Sobre', href: '/sobre' },
            { label: 'Serviços', href: '/servicos' },
            { label: 'Profissionais', href: '/profissionais' },
        ],
        recursos: [
            { label: 'Conteúdos Educacionais', href: '/conteudos-educacionais' },
            { label: 'Login', href: '/login' },
            { label: 'Cadastro Paciente', href: '/cadastro-paciente' },
            { label: 'Cadastro Enfermeira', href: '/cadastro-enfermeira' },
        ],
    };

    const contactInfo = [
        {
            icon: <FaEnvelope className="w-4 h-4" />,
            label: 'contato.gestarmais@gmail.com',
            href: 'mailto:contato.gestarmais@gmail.com',
        },
        {
            icon: <FaComments className="w-4 h-4" />,
            label: 'Chat Online',
            href: 'https://gestar-mais-kly8h.chat.blip.ai/?appKey=Z2VzdGFybWFpczoxNjk3NjE1Zi0yNjAyLTQwNTYtODYyMi02NjQ2ZmI3NmYxNGY=&_gl=1*1j02w2*_ga*OTczMzIwMjUwLjE3NTE5OTAyNTQ.*_ga_8GVWK8YMGL*czE3NjIyNTM1NjMkbzE1JGcxJHQxNzYyMjU3MDYzJGo1MyRsMCRoMTg5NTY1MTI2OQ',
        },
        {
            icon: <FaMapMarkerAlt className="w-4 h-4" />,
            label: 'Belo Horizonte, MG',
            href: null,
        },
    ];

    return (
        <footer className=" border-t border-border mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
                    <div className="lg:col-span-1">
                        <div className="flex items-center gap-3 mb-4">
                            <Image
                                src="/GestarMaisLogo.png"
                                alt="Logo Gestar+"
                                width={48}
                                height={48}
                                className="object-contain"
                            />
                            <div>
                                <h2 className="text-xl font-bold text-primary-dark">Gestar+</h2>
                                <p className="text-xs text-text-muted">Cuidando de você</p>
                            </div>
                        </div>
                        <p className="text-sm text-text-muted leading-relaxed">
                            Conectando enfermeiras especialistas a gestantes, oferecendo cuidado
                            personalizado e conteúdos educacionais de qualidade.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-primary-dark uppercase tracking-wider mb-4">
                            Páginas
                        </h3>
                        <ul className="space-y-3">
                            {footerLinks.navegacao.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        onClick={(e) => handleNavigation(e, link.href)}
                                        className="text-sm text-text-muted hover:text-primary transition-colors inline-block"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-primary-dark uppercase tracking-wider mb-4">
                            Recursos
                        </h3>
                        <ul className="space-y-3">
                            {footerLinks.recursos.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        onClick={(e) => handleNavigation(e, link.href)}
                                        className="text-sm text-text-muted hover:text-primary transition-colors inline-block"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-primary-dark uppercase tracking-wider mb-4">
                            Contato
                        </h3>
                        <ul className="space-y-3">
                            {contactInfo.map((info, index) => (
                                <li key={index}>
                                    {info.href ? (
                                        <a
                                            href={info.href}
                                            className="flex items-center gap-3 text-sm text-text-muted hover:text-primary transition-colors group"
                                            {...(info.href.startsWith('http') && {
                                                target: '_blank',
                                                rel: 'noopener noreferrer',
                                            })}
                                        >
                                            <span className="text-primary group-hover:scale-110 transition-transform">
                                                {info.icon}
                                            </span>
                                            <span>{info.label}</span>
                                        </a>
                                    ) : (
                                        <div className="flex items-center gap-3 text-sm text-text-muted">
                                            <span className="text-primary">{info.icon}</span>
                                            <span>{info.label}</span>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="border-t border-border mt-8 pt-8">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                        <p className="text-sm text-text-muted text-center sm:text-left">
                            © {currentYear} Gestar+. Todos os direitos reservados.
                        </p>
                        <div className="flex items-center gap-6">
                            <Link
                                href="/sobre"
                                onClick={(e) => handleNavigation(e, '/sobre')}
                                className="text-sm text-text-muted hover:text-primary transition-colors"
                            >
                                Termos de Uso
                            </Link>
                            <Link
                                href="/sobre"
                                onClick={(e) => handleNavigation(e, '/sobre')}
                                className="text-sm text-text-muted hover:text-primary transition-colors"
                            >
                                Privacidade
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
