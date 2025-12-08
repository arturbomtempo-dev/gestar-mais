'use client';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { useEffect, useState } from 'react';
import type { EmblaCarouselType } from 'embla-carousel';

export function InfoAndTipsCarousel() {
    const [embla, setEmbla] = useState<EmblaCarouselType | undefined>(undefined);
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        if (!embla) return;
        const onSelect = () => setSelectedIndex(embla.selectedScrollSnap());
        embla.on('select', onSelect);
        onSelect();
        return () => {
            embla.off('select', onSelect);
        };
    }, [embla]);

    const textosCarousel = [
        {
            text: (
                <>
                    Você sabia que o leite materno exclusivo nos primeiros 6 meses do bebê é de
                    extrema importância para a construção do seu sistema imunológico? O leite é rico
                    em proteínas e gorduras que nutrem e trazem saciedade. Além disso, há leucócitos
                    que fortalecem e protegem o seu bebê de eventuais problemas de saúde
                </>
            ),
        },
        {
            text: (
                <>
                    Você sabia que possuir um acompanhante durante o trabalho de parto é um{' '}
                    <strong>DIREITO</strong> da mulher? Escolha com consciência e responsabilidade.
                    Traga para perto pessoas especiais que tornarão seu processo do partejar ainda
                    mais leve e inesquecível.
                </>
            ),
        },
        {
            text: (
                <>
                    Você sabia que não é recomendado o uso de fármacos tópicos na mama ao longo da
                    gestação e amamentação? Os seios possuem glândulas que produzem lubrificante
                    natural, reduzindo os riscos de fissura mamária. O uso de tópicos entope os
                    canais glandulares, impedindo a excreção da lubrificação. Em caso de dúvidas,
                    procure um profissional especialista para avaliar as condições mamárias e
                    minimizar os riscos de amamentação ineficaz.
                </>
            ),
        },
    ];

    return (
        <>
            <Carousel
                opts={{
                    align: 'center',
                    loop: true,
                }}
                plugins={[
                    Autoplay({
                        delay: 10000,
                    }),
                ]}
                setApi={setEmbla}
            >
                <CarouselContent className="max-w-xl mx-auto">
                    {textosCarousel.map((item, idx) => (
                        <CarouselItem
                            className="flex items-center justify-center text-center"
                            key={idx}
                        >
                            <div className="max-w-xl text-sm md:text-base px-4">{item.text}</div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious className="cursor-pointer active:scale-90 text-primary-dark bg-primary-light hover:bg-primary hover:text-white -left-2 sm:-left-4   w-8 h-8 sm:w-9 sm:h-9" />
                <CarouselNext className="cursor-pointer active:scale-90 text-primary-dark bg-primary-light hover:bg-primary hover:text-white -right-2 sm:-right-4 w-8 h-8 sm:w-9 sm:h-9" />
            </Carousel>
            <div className="flex justify-center gap-2 mt-2">
                {textosCarousel.map((_, idx) => (
                    <button
                        key={idx}
                        className={`w-3 h-3 rounded-full transition-all ${selectedIndex === idx ? 'bg-primary' : 'bg-primary-light'}`}
                        aria-label={`Ir para slide ${idx + 1}`}
                        onClick={() => embla?.scrollTo(idx)}
                        type="button"
                    />
                ))}
            </div>
        </>
    );
}
