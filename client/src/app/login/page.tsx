'use client'

import React, { useState } from 'react'
import { api } from '../../lib/axios'
import { useAuth } from '@/hooks/use-auth'
import { FaArrowLeftLong } from 'react-icons/fa6'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

const loginImage = { src: '/login/login-image.jpg' }

export default function Login() {
    const { setUser } = useAuth()
    const router = useRouter()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
    const [loading, setLoading] = useState(false)

    function validate() {
        const e: typeof errors = {}
        if (!email) e.email = 'O email é obrigatório.'
        else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Informe um email válido.'
        if (!password) e.password = 'A senha é obrigatória.'
        else if (password.length < 6) e.password = 'A senha deve ter ao menos 6 caracteres.'
        setErrors(e)
        return Object.keys(e).length === 0
    }

    async function handleSubmit(ev?: React.FormEvent) {
        ev?.preventDefault()
        if (!validate()) return

        setLoading(true)
        setErrors({})

        try {
            await api.post('/auth/login', { email, password })
            const meResp = await api.get('/auth/me')

            if (meResp?.data) {
                setUser(meResp.data)
                toast.success(
                    `Bem-vindo(a), ${meResp.data.name}! Você foi autenticado com sucesso.`
                )

                if (meResp.data.role === 'NURSE') {
                    router.push('/editar-dados-enfermeira')
                } else if (meResp.data.role === 'PATIENT') {
                    router.push('/editar-dados-paciente')
                } else {
                    router.push('/')
                }
            } else {
                toast.error('Login realizado, mas não foi possível recuperar os dados do usuário.')
            }
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } }; message?: string }
            const msg = error?.response?.data?.message || error?.message || 'Erro desconhecido.'
            toast.error(`Falha no login: ${msg}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <main
            className="mt-[-4rem] flex h-screen items-center justify-center md:mt-0 md:ml-[-4.5rem] lg:ml-[-4.5rem]"
            style={{ backgroundColor: 'var(--bg-color)' }}
        >
            <section className="grid w-4/5 items-center rounded-2xl bg-white p-9 lg:grid-cols-2 lg:p-14">
                <div className="w-full lg:w-11/12">
                    <p
                        onClick={() => router.back()}
                        className="mb-6 flex cursor-pointer items-center gap-2 text-sm lg:text-base"
                        style={{ color: 'var(--text-strong-color)' }}
                    >
                        <FaArrowLeftLong />{' '}
                        <span className="transition-all hover:border-b-2 hover:border-black">
                            Voltar
                        </span>
                    </p>
                    <h1
                        className="text-3xl font-bold lg:text-5xl"
                        style={{ color: 'var(--text-strong-color)' }}
                    >
                        Seja bem vinda de volta à Gestar+
                    </h1>
                    <p className="my-5 text-base" style={{ color: 'var(--text-muted-color' }}>
                        Preencha suas informações abaixo para fazer login no sistema.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
                        <div>
                            <input
                                placeholder="E-mail"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-[8px] border-2 px-6 py-2.5 lg:w-11/12"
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
                            <input
                                type="password"
                                placeholder="Senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-[8px] border-2 px-6 py-2.5 lg:w-11/12"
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

                        <button
                            type="submit"
                            className="w-full cursor-pointer bg-[#b26be5] py-3 font-extrabold text-white lg:w-11/12"
                            disabled={loading}
                        >
                            {loading ? 'Entrando...' : 'Entrar'}
                        </button>
                        <p
                            className="w-full text-center text-sm lg:w-11/12"
                            style={{ color: 'var(--text-muted-color' }}
                        >
                            Esqueceu a senha?{' '}
                            <a
                                href="#"
                                className="border-b-muted-foreground cursor-pointer hover:border-b-1"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Clique aqui
                            </a>
                        </p>
                    </form>
                </div>
                <div className="hidden lg:block">
                    <img
                        src={loginImage.src}
                        alt="Imagem de gestante"
                        className="h-[460px] w-full rounded-2xl object-cover"
                    />
                </div>
            </section>
        </main>
    )
}
