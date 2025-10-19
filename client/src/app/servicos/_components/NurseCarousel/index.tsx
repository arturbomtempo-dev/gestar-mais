'use client'

import Image from 'next/image'
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel"

type Nurse = {
    id: string
    name: string
    imageUrl?: string
    coren?: string
    email: string
}

interface NurseCarouselProps {
    nurses: Nurse[]
}

export default function NurseCarousel({ nurses }: NurseCarouselProps) {
    if (nurses.length === 0) {
        return (
            <div className="text-center py-4">
                <p className="text-gray-500">Nenhuma enfermeira associada a este serviço</p>
            </div>
        )
    }

    return (
        <div className="w-full">
            
            <Carousel
                opts={{
                    align: "start",
                    loop: true,
                }}
                className="w-full"
            >
                <CarouselContent className="-ml-2 md:-ml-4">
                    {nurses.map((nurse) => (
                        <CarouselItem 
                            key={nurse.id} 
                            className="pl-2 md:pl-4 basis-full md:basis-1/3"
                        >
                            <div className="flex flex-col items-center text-center p-2">
                                <div className="relative w-16 h-16 mb-3">
                                    {nurse.imageUrl ? (
                                        <Image
                                            src={nurse.imageUrl}
                                            alt={nurse.name}
                                            fill
                                            className="rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 bg-gradient-to-br from-purple-200 to-purple-300 rounded-full flex items-center justify-center">
                                            <span className="text-purple-700 font-semibold text-lg">
                                                {nurse.name.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm font-medium text-gray-900 leading-tight">
                                    {nurse.name}
                                </p>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                
                {/* Botões de navegação - só aparecem se houver mais de 3 enfermeiras em desktop ou mais de 1 em mobile */}
                {nurses.length > 1 && (
                    <>
                        <CarouselPrevious className="left-0 -translate-x-1/2" />
                        <CarouselNext className="right-0 translate-x-1/2" />
                    </>
                )}
            </Carousel>
        </div>
    )
}
