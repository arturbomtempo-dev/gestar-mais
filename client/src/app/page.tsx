import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LuUserPlus, LuStethoscope, LuLogIn } from 'react-icons/lu'
import Image from 'next/image'

export default function Home() {
    return (
        <div className="bg-primary-light flex min-h-screen items-center justify-center p-4">
            <div className="border-primary-light w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-xl">
                <div className="mb-8">
                    <Image
                        src="/GestarMaisLogo.png"
                        alt="Gestar+ Logo"
                        width={120}
                        height={120}
                        className="mx-auto rounded-full shadow-lg"
                    />
                </div>

                {/* Título */}
                <h1 className="text-text-strong mb-2 text-3xl font-bold">Bem-vindo ao Gestar+</h1>
                <p className="text-text-muted mb-8">
                    Sua plataforma de cuidados durante a gestação
                </p>

                {/* Menu de Navegação */}
                <div className="space-y-4">
                    <Link href="/cadastro-enfermeira" className="block">
                        <Button
                            className="bg-primary-dark hover:bg-hover h-14 w-full cursor-pointer rounded-xl text-lg text-white shadow-lg transition-all duration-300 hover:scale-105"
                            size="lg"
                        >
                            <LuStethoscope className="mr-3 h-6 w-6" />
                            Cadastrar como Enfermeira
                        </Button>
                    </Link>

                    <Link href="/cadastro-paciente" className="block">
                        <Button
                            className="bg-primary hover:bg-primary-dark h-14 w-full cursor-pointer rounded-xl text-lg text-white shadow-lg transition-all duration-300 hover:scale-105"
                            size="lg"
                        >
                            <LuUserPlus className="mr-3 h-6 w-6" />
                            Cadastrar como Gestante
                        </Button>
                    </Link>

                    <Link href="/login" className="block">
                        <Button
                            variant="outline"
                            className="border-primary-dark text-primary-dark hover:bg-primary-dark h-14 w-full cursor-pointer rounded-xl border-2 bg-white text-lg shadow-lg transition-all duration-300 hover:scale-105 hover:text-white"
                            size="lg"
                        >
                            <LuLogIn className="mr-3 h-6 w-6" />
                            Fazer Login
                        </Button>
                    </Link>
                </div>

                {/* Rodapé */}
                <div className="border-border mt-8 border-t pt-6">
                    <p className="text-muted-foreground text-sm">
                        Cuidando de você e do seu bebê com carinho
                    </p>
                </div>
            </div>
        </div>
    )
}
