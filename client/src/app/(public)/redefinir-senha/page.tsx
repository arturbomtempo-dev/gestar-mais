'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/axios';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState } from 'react';
import { toast } from 'sonner';

export default function ResetPassword() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({});
    const [loading, setLoading] = useState(false);

    function validate() {
        const e: typeof errors = {};

        if (!password) {
            e.password = 'A senha é obrigatória.';
        } else if (password.length < 8) {
            e.password = 'A senha deve ter pelo menos 8 caracteres.';
        } else if (!/^(?=.*[A-Za-z])(?=.*\d)(?=.*[\W_]).*$/.test(password)) {
            e.password = 'A senha deve conter letra, número e caractere especial.';
        }

        if (!confirmPassword) {
            e.confirmPassword = 'A confirmação de senha é obrigatória.';
        } else if (password !== confirmPassword) {
            e.confirmPassword = 'As senhas não coincidem.';
        }

        setErrors(e);
        return Object.keys(e).length === 0;
    }

    async function handleSubmit(ev?: React.FormEvent) {
        ev?.preventDefault();

        if (loading) return;

        if (!token) {
            toast.error(
                'Token de redefinição não encontrado. Por favor, use o link enviado por e-mail.'
            );
            return;
        }

        if (!validate()) return;

        setLoading(true);
        setErrors({});

        try {
            const response = await api.post('/auth/reset-password', {
                token,
                newPassword: password,
            });

            if (response.data?.message) {
                toast.success('Senha redefinida com sucesso! Você já pode fazer login.', {
                    duration: 5000,
                });

                setTimeout(() => {
                    router.push('/login');
                }, 2000);
            }
        } catch (err: any) {
            toast.error(
                'Erro ao tentar redefinir a senha. O token pode estar inválido ou expirado.'
            );
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-[100dvh] md:min-h-[calc(100dvh+4rem)] items-center justify-center md:mt-[-4rem] md:ml-[-4.5rem] lg:ml-[-4.5rem] bg-primary-light">
            <section className="w-4/5 max-w-2xl rounded-2xl bg-white p-9 lg:p-14">
                <div className="w-full">
                    <h1
                        className="text-3xl font-bold lg:text-5xl"
                        style={{ color: 'var(--text-strong-color)' }}
                    >
                        Redefinir senha
                    </h1>
                    <p className="my-5 text-base" style={{ color: 'var(--text-muted-color' }}>
                        Crie uma nova senha segura para sua conta. A senha deve ter no mínimo 8
                        caracteres, incluindo letras, números e caracteres especiais.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                        <div>
                            <Input
                                type="password"
                                placeholder="Nova senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-md py-5 font-semibold px-6"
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

                        <div className="mb-4">
                            <Input
                                type="password"
                                placeholder="Confirmar nova senha"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-md py-5 font-semibold px-6"
                                style={{ borderColor: 'var(--border-color)' }}
                                aria-invalid={!!errors.confirmPassword}
                                aria-describedby={
                                    errors.confirmPassword ? 'confirmPassword-error' : undefined
                                }
                            />
                            {errors.confirmPassword && (
                                <p
                                    id="confirmPassword-error"
                                    className="text-destructive mt-1 text-sm"
                                >
                                    {errors.confirmPassword}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="w-full cursor-pointer bg-primary hover:bg-hover py-5 font-extrabold text-white text-md"
                            disabled={loading || !token}
                        >
                            {loading ? 'Redefinindo...' : 'Redefinir senha'}
                        </Button>

                        <p
                            className="w-full text-center text-sm"
                            style={{ color: 'var(--text-muted-color' }}
                        >
                            Lembrou da senha?{' '}
                            <Link
                                href="/login"
                                className="border-b-muted-foreground cursor-pointer hover:border-b-1 text-primary hover:text-hover transition-colors"
                            >
                                Voltar para o login
                            </Link>
                            .
                        </p>
                    </form>
                </div>
            </section>
        </main>
    );
}
