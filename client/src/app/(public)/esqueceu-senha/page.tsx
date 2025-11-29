'use client';

import { BackButton } from '@/components/backButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/axios';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';
import { toast } from 'sonner';

const forgotPasswordImage = { src: '/forgot-password/image.jpg' };

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [errors, setErrors] = useState<{ email?: string }>({});
    const [loading, setLoading] = useState(false);

    function validate() {
        const e: typeof errors = {};
        if (!email) {
            e.email = 'O email é obrigatório.';
        } else if (!/^\S+@\S+\.\S+$/.test(email)) {
            e.email = 'Informe um email válido.';
        }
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
            const response = await api.post('/auth/forgot-password', { email });

            toast.success(
                'E-mail enviado! Se o endereço estiver cadastrado, você receberá as instruções para redefinir sua senha.',
                { duration: 6000 }
            );

            setEmail('');
        } catch (err: any) {
            toast.success(
                'Solicitação processada! Se o e-mail estiver cadastrado, você receberá as instruções.',
                { duration: 6000 }
            );
            setEmail('');
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-[100dvh] md:min-h-[calc(100dvh+4rem)] items-center justify-center md:mt-[-4rem] md:ml-[-4.5rem] lg:ml-[-4.5rem] bg-primary-light">
            <section className="grid w-4/5 items-center rounded-2xl bg-white p-9 lg:grid-cols-2 lg:p-14">
                <div className="hidden lg:block">
                    <Image
                        src={forgotPasswordImage.src}
                        alt="Imagem da tela de esqueceu a senha"
                        className="h-[460px] w-full rounded-2xl object-cover"
                        width={1000}
                        height={1000}
                    />
                </div>
                <div className="lg:ml-16 w-full lg:w-11/12">
                    <BackButton />
                    <h1
                        className="text-3xl font-bold lg:text-5xl"
                        style={{ color: 'var(--text-strong-color)' }}
                    >
                        Esqueceu a senha?
                    </h1>
                    <p className="my-5 text-base" style={{ color: 'var(--text-muted-color' }}>
                        Informe o e-mail cadastrado na sua conta. Enviaremos um link para que você
                        possa redefinir sua senha com segurança.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                        <div className="mb-4">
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

                        <Button
                            type="submit"
                            className="w-full cursor-pointer bg-primary hover:bg-hover py-5 font-extrabold text-white text-md lg:w-11/12"
                            disabled={loading}
                        >
                            {loading ? 'Enviando...' : 'Enviar'}
                        </Button>
                        <p
                            className="w-full text-center text-sm lg:w-11/12"
                            style={{ color: 'var(--text-muted-color' }}
                        >
                            Lembrou a senha?{' '}
                            <Link
                                href="/login"
                                className="border-b-muted-foreground cursor-pointer hover:border-b-1 text-primary hover:text-hover transition-colors"
                            >
                                Fazer login
                            </Link>
                        </p>
                    </form>
                </div>
            </section>
        </main>
    );
}
