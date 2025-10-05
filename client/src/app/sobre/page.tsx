'use client'

import {
    Heart,
    Users,
    LightbulbFilament,
    ShieldCheck,
    Star,
    EnvelopeSimple,
    InstagramLogo,
    Phone,
    MapPin,
    Clock,
} from 'phosphor-react'

export default function About() {
    return (
        <div className="bg-muted flex min-h-screen flex-col items-center justify-start p-4 py-2 pt-5">
            <section className="mt-10">
                <h1 className="text-center text-4xl font-bold text-gray-900">Sobre o Gestar+</h1>
                <p className="mx-auto mt-4 max-w-4xl text-center text-sm text-gray-700">
                    O Gestar+ é uma plataforma que une gestantes e enfermeiras obstetras, oferecendo
                    uma solução prática para cadastro e gerenciamento de consultas. O sistema
                    facilita a prestação de serviços ao exibir as opções disponíveis e a agenda das
                    profissionais, além de incluir um chat integrado para comunicação direta. Com um
                    calendário intuitivo, o Gestar+ promove organização e praticidade, garantindo um
                    acompanhamento completo e eficiente durante toda a gestação.
                </p>
            </section>
            <section className="mx-auto mt-10 flex max-w-4xl flex-col gap-12 p-6 px-5 pt-2 md:flex-row md:pt-6">
                <div className="w-full space-y-4">
                    <h2 className="mt-3 text-center text-2xl font-bold text-gray-900">
                        Nossa Missão
                    </h2>
                    <div className="rounded-lg border-2 border-gray-200 p-5">
                        <p className="max-w-4xl text-center text-sm text-gray-700">
                            Nossa missão é conectar enfermeiras obstetras a gestantes,
                            proporcionando um acompanhamento próximo que garante segurança, conforto
                            e preparo durante toda a gestação. Oferecemos suporte especializado, com
                            enfermeiras que auxiliam em todas as etapas, desde o pré-natal até o
                            pós-parto, incluindo amamentação e outros cuidados essenciais para uma
                            experiência tranquila e saudável.
                        </p>
                        <div className="flex justify-center">
                            <a
                                href="#contato"
                                className="mt-5 inline-block rounded-lg border-2 border-purple-600 px-4 py-2 text-center text-purple-700 transition-colors duration-300 ease-in-out hover:bg-purple-600 hover:text-white"
                                onClick={(e) => {
                                    e.preventDefault()
                                    const target = document.querySelector('#contato')
                                    if (target) {
                                        target.scrollIntoView({ behavior: 'smooth' })
                                    }
                                }}
                            >
                                Entrar em contato
                            </a>
                        </div>
                    </div>
                </div>
            </section>
            <section className="mx-auto flex max-w-4xl flex-col gap-12 rounded-lg p-6 px-5 pt-2 md:pt-6">
                <h2 className="mt-3 text-center text-2xl font-bold text-gray-900">
                    Nossos Valores
                </h2>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="flex flex-col items-center rounded-lg border p-3 text-center">
                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-purple-200">
                            <Heart size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <h3 className="text-md font-semibold text-gray-800">
                            Cuidado Especializado
                        </h3>
                        <p className="text-sm text-gray-600">
                            Atenção e dedicação para o bem-estar dos nossos pacientes.
                        </p>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border p-3 text-center">
                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-purple-200">
                            <Star size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <h3 className="text-md font-semibold text-gray-800">Excelência</h3>
                        <p className="text-sm text-gray-600">
                            Buscamos sempre a excelência em tudo o que fazemos.
                        </p>
                    </div>
                    <div className="flex flex-col items-center rounded-lg border p-3 text-center">
                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-purple-200">
                            <ShieldCheck size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800">Segurança</h3>
                        <p className="text-sm text-gray-600">
                            Garantimos a proteção e o cuidado em todas as ações.
                        </p>
                    </div>
                </div>
            </section>
            <h2 className="mt-10 text-center text-2xl font-bold text-gray-900">
                Por que escolher a Gestar+?
            </h2>
            <section className="mx-auto mt-5 flex max-w-4xl flex-col gap-12 rounded-lg p-6 px-5 pt-2 md:pt-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="flex items-center rounded-lg border p-3">
                        <div className="mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-200">
                            <Heart size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-md font-semibold text-gray-800">
                                Cuidado Especializado
                            </h3>
                            <p className="text-sm text-gray-600">
                                Enfermeiras especializadas em saúde materna e neonatal com anos de
                                experiencia
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center rounded-lg border p-3">
                        <div className="mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-200">
                            <ShieldCheck size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-md font-semibold text-gray-800">
                                Segurança e Confiança
                            </h3>
                            <p className="text-sm text-gray-600">
                                Profissionais e protocolos rigorosos para sua segurança e bem-estar.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center rounded-lg border p-3">
                        <div className="mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-200">
                            <Clock size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-md font-semibold text-gray-800">
                                Disponibilidade Flexível
                            </h3>
                            <p className="text-sm text-gray-600">
                                Atendimento online e presencial com horários que se adaptam à sua
                                rotina
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center rounded-lg border p-3">
                        <div className="mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-200">
                            <Users size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-md font-semibold text-gray-800">
                                Suporte Continuo
                            </h3>
                            <p className="text-sm text-gray-600">
                                Acompanhamento durante a jornada de gestação e primeiros meses do
                                bebê
                            </p>
                        </div>
                    </div>
                </div>
            </section>
            <section
                id="contato"
                className="mx-auto mt-5 flex w-full max-w-4xl flex-col gap-6 rounded-lg border-2 border-gray-200 p-6 px-5 pt-2 md:pt-6"
            >
                <h2 className="mt-3 text-center text-2xl font-bold text-gray-900">
                    Entre em contato
                </h2>
                <p className="text-center text-gray-600">
                    Estamos aqui para esclarecer suas dúvidas e agendar sua consulta.
                </p>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div className="flex items-center rounded-lg border p-3">
                        <div className="mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-200">
                            <EnvelopeSimple
                                size={24}
                                weight="regular"
                                className="text-purple-700"
                            />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-md font-semibold text-gray-800">Email</h3>
                            <p className="text-sm text-gray-600">contato@gestarmais.com</p>
                        </div>
                    </div>
                    <div className="flex items-center rounded-lg border p-3">
                        <div className="mr-4 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-200">
                            <InstagramLogo size={24} weight="regular" className="text-purple-700" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-md font-semibold text-gray-800">Instagram</h3>
                            <p className="text-sm text-gray-600">@gestarmais</p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
