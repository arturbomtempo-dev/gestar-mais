'use client'
import { Clock, Heart, Users } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { UserCardSkeleton } from '@/components/ui/skeleton'
import { useNurses } from '@/hooks/use-user-data'
import { lazy, Suspense } from 'react'
import { getUserInitials } from '@/utils/getUserInitials'

const InfoAndTipsCarousel = lazy(() =>
    import('@/components/InfoAndTipsCarousel').then(module => ({
        default: module.InfoAndTipsCarousel
    }))
)

export default function Home() {
    const { data: nurses = [], isLoading: loading, error } = useNurses()

    type cardInfo = {
        icon: React.ElementType
        title: string
        info: string
    }

    const siteData: cardInfo[] = [
        {
            icon: Clock,
            title: "Atuando desde",
            info: "2025",
        },
        {
            icon: Heart,
            title: "Satisfação",
            info: "95%",
        },
        {
            icon: Users,
            title: "Pacientes Assistidas",
            info: "95%",
        }
    ]
    


    return (
        <div className="bg-muted flex min-h-screen flex-col items-center justify-start p-4 py-4 pt-5">
            <section className="flex justify-center flex-col items-center px-2 sm:px-4">
                <div className="flex justify-center">
                    <Image
                        src="/GestarMaisLogo.png"
                        alt="Logo Gestar+"
                        width={300}
                        height={300}
                        priority={true}
                        className="object-contain w-48 h-48 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80"
                    />
                </div>
                <h1 className="text-center text-xl sm:text-2xl md:text-3xl max-w-3xl font-bold text-gray-900 px-2">
                    Conectando gestantes e enfermeiras obstetras com cuidado e confiança
                </h1>
                <p className="mx-auto mt-6 sm:mt-8 md:mt-10 max-w-4xl text-center text-sm sm:text-base md:text-md text-gray-700 px-2">
                    Nossa plataforma aproxima gestantes de enfermeiras obstetras qualificadas, oferecendo acompanhamento seguro, humanizado e acessível em todas as fases da gestação.
                </p>
            </section>

            <section className="mx-auto mt-6 sm:mt-8 md:mt-10 w-full max-w-4xl px-2 sm:px-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                    {siteData.map((data, idx) => (
                        <div key={idx} className="bg-white/50 flex flex-col items-center rounded-lg border p-4 sm:p-6 text-center">
                            <div className="flex h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-full bg-purple-200">
                                <data.icon size={20} className="text-purple-700 sm:w-6 sm:h-6" />
                            </div>
                            <p className="text-sm sm:text-md font-bold text-gray-600 mt-3 sm:mt-4">
                                {data.title}
                            </p>
                            <p className='mt-1 sm:mt-2 font-extrabold text-primary text-2xl sm:text-3xl'>
                                {data.info}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mx-auto mt-6 sm:mt-8 md:mt-10 w-full max-w-4xl px-2 sm:px-4">
                <h2 className="text-center text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 px-2">
                    Informações e dicas importantes
                </h2>
                <div className="rounded-lg border p-4 sm:p-6 shadow-sm bg-white/50">
                    <div className='max-w-xl mx-auto '>
                        <Suspense fallback={
                            <div className="flex items-center justify-center h-24 sm:h-32">
                                <div className="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-b-2 border-purple-600"></div>
                            </div>
                        }>
                            <InfoAndTipsCarousel />
                        </Suspense>
                    </div>
                </div>
            </section>

            <section className=" mx-auto mt-6 sm:mt-8 md:mt-10 w-full max-w-4xl grid grid-cols-1 px-2 sm:px-4">
                <h2 className="mt-3 text-center text-xl sm:text-2xl font-bold text-gray-900 px-2">
                    Nossa Equipe Especializada
                </h2>
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mt-4">
                        {Array.from({ length: 3 }).map((_, idx) => (
                            <UserCardSkeleton key={idx} />
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center mt-4 p-4 sm:p-6 border border-dashed border-red-300 rounded-lg mx-2">
                        <p className="text-red-600 text-base sm:text-lg">Erro ao carregar enfermeiras</p>
                    </div>
                ) : nurses.length === 0 ? (
                    <div className="text-center mt-4 p-4 sm:p-6 border border-dashed border-gray-300 rounded-lg mx-2">
                        <p className="text-gray-600 text-base sm:text-lg">
                            Nenhuma enfermeira cadastrada no momento
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mt-4">
                            {nurses.slice(0, 3).map((nurse) => (
                                <div key={nurse.id} className="bg-white/50 flex flex-col items-center rounded-lg border p-4 sm:p-6 text-center">
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-[100px] md:h-[100px] relative overflow-hidden rounded-full bg-gray-200 flex items-center justify-center">
                                        {nurse.imageUrl ? (
                                            <Image
                                                src={nurse.imageUrl}
                                                alt={`Foto de ${nurse.name}`}
                                                fill
                                                sizes="(max-width: 640px) 80px, (max-width: 768px) 96px, 100px"
                                                className="object-cover"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div
                                                className="flex h-full w-full items-center justify-center text-3xl sm:text-4xl md:text-5xl font-medium text-white"
                                                style={{ backgroundColor: '#C084FC' }}
                                            >
                                                {getUserInitials(nurse.name)}
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-sm sm:text-md font-bold text-gray-600 mt-3 sm:mt-4">
                                        {nurse.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <Button className='cursor-pointer mx-auto mt-4 px-4 sm:px-6 text-sm sm:text-base'>
                            Ver mais
                        </Button>
                    </>
                )}
            </section>
        </div>
    )
}
