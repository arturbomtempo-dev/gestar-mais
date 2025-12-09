'use client';

import { BackButton } from '@/components/backButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';
import { toast } from 'sonner';

const loginImage = { src: '/login/login-image.jpg' };

export default function Login() {
    const { setUser } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
    const [loading, setLoading] = useState(false);

    function validate() {
        const e: typeof errors = {};
        if (!email) e.email = 'O email é obrigatório.';
        else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Informe um email válido.';
        if (!password) e.password = 'A senha é obrigatória.';
        else if (password.length < 6) e.password = 'A senha deve ter ao menos 6 caracteres.';
        setErrors(e);
        return Object.keys(e).length === 0;
    }

    async function handleSubmit(ev?: React.FormEvent) {
        ev?.preventDefault();

        if (loading) return;

        if (!validate()) return;

        setLoading(true);
        setErrors({});

        try {
            const response = await api.post('/auth/login', { email, password });

            if (response?.data?.access_token && response?.data?.user) {
                sessionStorage.setItem('access_token', response.data.access_token);
                sessionStorage.setItem('user', JSON.stringify(response.data.user));

                setUser(response.data.user);

                toast.success(
                    `Bem-vindo(a), ${response.data.user.name}! Você foi autenticado com sucesso.`
                );

                let redirectUrl = '/';
                if (response.data.user.role === 'NURSE') {
                    redirectUrl = '/perfil-enfermeira';
                } else if (response.data.user.role === 'PATIENT') {
                    redirectUrl = '/perfil-paciente';
                } else if (response.data.user.role === 'ADMIN') {
                    redirectUrl = '/categorias';
                }

                setTimeout(() => {
                    window.location.href = redirectUrl;
                }, 300);
            } else {
                toast.error('Login realizado, mas não foi possível recuperar os dados do usuário.');
                setLoading(false);
                return;
            }
        } catch (err: unknown) {
            let errorMessage = 'Credenciais inválidas.';

            if (err && typeof err === 'object' && 'response' in err) {
                const axiosError = err as { response?: { data?: { message?: string } } };
                const serverMessage = axiosError.response?.data?.message;

                if (serverMessage) {
                    if (serverMessage.includes('deactivated')) {
                        errorMessage = 'Conta desassociada. Entre em contato com o suporte.';
                    } else if (serverMessage.includes('pending approval')) {
                        errorMessage =
                            'Sua conta está aguardando aprovação. Por favor, aguarde até que um administrador aprove seu cadastro.';
                    } else if (serverMessage.includes('rejected')) {
                        errorMessage =
                            'Sua conta foi rejeitada. Entre em contato com o suporte para mais informações.';
                    } else {
                        errorMessage = serverMessage;
                    }
                }
            }

            toast.error(errorMessage);
            setLoading(false);
            return;
        }
    }

    return (
        <main className="flex min-h-[100dvh] md:min-h-[calc(100dvh+4rem)] items-center justify-center md:mt-[-4rem] md:ml-[-4.5rem] lg:ml-[-4.5rem] bg-primary-light">
            <section className="grid w-4/5 items-center rounded-2xl bg-white p-9 lg:grid-cols-2 lg:p-14">
                <div className="w-full lg:w-11/12">
                    <BackButton redirectTo="/" />
                    <h1
                        className="text-3xl font-bold lg:text-5xl"
                        style={{ color: 'var(--text-strong-color)' }}
                    >
                        Seja bem-vinda de volta à Gestar+
                    </h1>
                    <p className="my-5 text-base" style={{ color: 'var(--text-muted-color' }}>
                        Preencha suas informações abaixo para fazer login no sistema.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                        <div>
                            <Input
                                placeholder="E-mail"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-md py-5 font-semibold px-6 lg:w-11/12"
                                style={{ borderColor: 'var(--border-color)' }}
                                aria-invalid={!!errors.email}
                                aria-describedby={errors.email ? 'email-error' : undefined}
                            />
                            {errors.email && (
                                <p id="email-error" className="text-destructive mt-1 text-sm">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div className="mb-4">
                            <Input
                                type="password"
                                placeholder="Senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-md py-5 font-semibold px-6 lg:w-11/12"
                                style={{ borderColor: 'var(--border-color)' }}
                                aria-invalid={!!errors.password}
                                aria-describedby={errors.password ? 'password-error' : undefined}
                            />
                            {errors.password && (
                                <p id="password-error" className="text-destructive mt-1 text-sm">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full cursor-pointer bg-primary hover:bg-hover py-5 font-extrabold text-white text-md lg:w-11/12"
                            disabled={loading}
                        >
                            {loading ? 'Entrando...' : 'Entrar'}
                        </Button>
                        <p
                            className="w-full text-center text-sm lg:w-11/12"
                            style={{ color: 'var(--text-muted-color' }}
                        >
                            Esqueceu a senha?{' '}
                            <Link
                                href="/esqueceu-senha"
                                className="border-b-muted-foreground cursor-pointer hover:border-b-1 text-primary hover:text-hover transition-colors"
                            >
                                Clique aqui
                            </Link>
                        </p>
                    </form>
                </div>
                <div className="hidden lg:block">
                    <Image
                        src={loginImage.src}
                        alt="Imagem de gestante"
                        className="h-[460px] w-full rounded-2xl object-cover"
                        width={1000}
                        height={1000}
                    />
                </div>
            </section>
        </main>
    );
}
