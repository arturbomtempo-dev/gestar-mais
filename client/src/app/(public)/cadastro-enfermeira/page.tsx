import { BackButton } from '@/components/backButton';
import { FormCadastros } from '@/components/formCadastros';
import Image from 'next/image';
import Link from 'next/link';

export default function NurseRegistration() {
    return (
        <div className="flex min-h-screen flex-col md:flex-row">
            <div className="bg-primary-light order-2 flex w-full flex-1 items-center justify-center pt-10 md:order-2 md:flex-auto md:pt-6 lg:pt-0">
                <div className="max-w-2xl px-4 text-center md:px-8">
                    <FormCadastros TipoCadastro="Enfermeira" />
                    <div className="mt-4">
                        <p className="mb-4 text-xs text-white">
                            Já possui cadastro? Faça login{' '}
                            <Link href="/login" className="underline">
                                aqui
                            </Link>
                        </p>
                    </div>
                </div>
            </div>

            <div className="order-1 flex items-center justify-center bg-white md:order-1">
                <div className="max-w-60 text-center md:max-w-full">
                    <Image
                        src="/GestarMaisLogo.png"
                        alt="Logo Gestar+"
                        width={500}
                        height={500}
                        className="object-contain"
                    />
                </div>
            </div>
        </div>
    );
}
