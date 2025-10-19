'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
            <div className="text-center max-w-lg">
                <div className="mb-8">
                    <Image
                        src="/GestarMaisLogo.png"
                        alt="Logo Gestar+"
                        width={200}
                        height={200}
                        className="mx-auto"
                        priority
                    />
                </div>

                <h1 className="text-6xl font-bold text-gray-800 mb-4">404</h1>
                
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">
                    Página não encontrada
                </h2>
                
                <p className="text-gray-600 mb-8 leading-relaxed">
                    Ops! A página que você está procurando não foi encontrada.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/">
                        <Button 
                            className="w-full cursor-pointer sm:w-auto bg-primary hover:bg-hover text-white px-6 py-3"
                            size="lg"
                        >
                            <Home className="w-4 h-4 mr-2" />
                            Voltar ao Início
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    )
}