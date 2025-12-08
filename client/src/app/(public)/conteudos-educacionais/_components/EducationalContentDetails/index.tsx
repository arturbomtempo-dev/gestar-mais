'use client';

import { BackButton } from '@/components/backButton';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { getUserInitials } from '@/utils/getUserInitials';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

type LinkItem = {
    id: string;
    educationalContentId: string;
    url: string;
    createdAt: string;
};

type Category = {
    id: string;
    title: string;
};

type CategoryEducationalContent = {
    id: string;
    categoryId: string;
    educationalContentId: string;
    category: Category;
};

type EducationalContent = {
    id: string;
    title: string;
    imageUrl?: string | null;
    description: string;
    content: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
    categoryEducationalContents?: CategoryEducationalContent[];
    links?: LinkItem[];
};

export default function EducationalContentDetail() {
    const params = useParams();
    const id = (params?.id as string) || '';
    const [item, setItem] = useState<EducationalContent | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [author, setAuthor] = useState<{ name?: string; imageUrl?: string | null } | null>(null);

    const isProbablyImageUrl = (src?: string | null) => {
        if (!src) return false;
        const s = src.trim();
        if (s.startsWith('/') || s.startsWith('http://') || s.startsWith('https://')) return true;
        if (/[.](png|jpe?g|webp|gif|svg|bmp|avif)(\?|$)/i.test(s)) return true;
        return false;
    };

    useEffect(() => {
        const fetchContent = async () => {
            if (!id) {
                toast.error('ID do conteúdo não encontrado');
                return;
            }

            let mounted = true;

            try {
                setLoading(true);
                const res = await api.get(`/educational-contents/${id}`);
                if (!mounted) return;
                setItem(res.data);

                // Buscar autor
                if (res.data.userId) {
                    try {
                        const authorRes = await api.get(`/users/${res.data.userId}`);
                        if (!mounted) return;
                        setAuthor(authorRes.data || null);
                    } catch (err) {
                        console.error('Erro ao buscar autor:', err);
                        if (mounted) setAuthor(null);
                    }
                }
            } catch (error) {
                console.error('Erro ao buscar conteúdo:', error);
                const err = asAxiosError(error);
                if (mounted) {
                    if (err?.response?.status === 404) {
                        toast.error('Conteúdo não encontrado');
                    } else {
                        const message = err?.response?.data?.message;
                        setError(
                            typeof message === 'string' 
                                ? message 
                                : Array.isArray(message) 
                                ? message.join(', ') 
                                : 'Erro ao carregar conteúdo'
                        );
                    }
                }
            } finally {
                if (mounted) setLoading(false);
            }

            return () => {
                mounted = false;
            };
        };

        fetchContent();
    }, [id]);

    if (!id) {
        return (
            <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">
                            ID do conteúdo não informado
                        </h2>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-t-transparent"></div>
                        <p className="text-gray-600">Carregando conteúdo...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
                <div className="flex items-center justify-center py-12">
                    <div className="text-center text-red-500">{error}</div>
                </div>
            </div>
        );
    }

    if (!item) {
        return (
            <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
                <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                        <h2 className="mb-2 text-xl font-semibold text-gray-900">
                            Conteúdo não encontrado
                        </h2>
                        <p className="text-gray-600">
                            O conteúdo solicitado não foi encontrado ou não existe.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto min-h-screen w-full max-w-[930px] mb-10">
            <div className="relative h-[300px] w-full">
                <Image
                    className="object-cover w-full"
                    src={item.imageUrl || '/GestarMaisLogo.png'}
                    alt={`Imagem do conteúdo ${item.title}`}
                    fill
                />
            </div>
            <div id="conteudo" className="p-5">
                <BackButton />

                <div className="mb-4 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-start">
                    <h1 id="titulo" className="my-2 mb-2 text-2xl font-bold">
                        {item.title}
                    </h1>
                </div>

                <div className="criadora mb-3 flex items-center gap-2">
                    <div className="h-[30px] w-[30px]">
                        {author && isProbablyImageUrl(author.imageUrl) ? (
                            <Image
                                className="h-full w-full rounded-full object-cover"
                                width={30}
                                height={30}
                                src={author.imageUrl as string}
                                alt={author.name || 'Autor'}
                            />
                        ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-light text-primary-dark">
                                <span className="text-xs font-semibold">
                                    {getUserInitials(author?.name || item?.title)}
                                </span>
                            </div>
                        )}
                    </div>
                    <p id="criadora" className="font-semibold text-gray-700">
                        {author?.name || 'Autor'}
                    </p>
                </div>

                {item.categoryEducationalContents &&
                    item.categoryEducationalContents.length > 0 && (
                        <div className="categoria mb-3 flex items-center gap-2">
                            <span className="font-semibold text-purple-700">
                                {item.categoryEducationalContents.length > 1
                                    ? 'Categorias:'
                                    : 'Categoria:'}
                            </span>
                            <div className="flex flex-wrap gap-2">
                                {item.categoryEducationalContents.map((cec) => (
                                    <span
                                        key={cec.id}
                                        className="px-2 py-1 bg-purple-100 text-purple-700 rounded-md text-sm"
                                    >
                                        {cec.category.title}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                <p id="conteudo-material" className="whitespace-pre-wrap break-words">
                    {item.content}
                </p>

                {item.links && item.links.length > 0 && (
                    <div className="mt-5">
                        <h4 className="font-semibold">Links úteis:</h4>
                        {item.links.map((l) => (
                            <div key={l.id}>
                                <a
                                    className="text-purple-700 underline"
                                    href={l.url}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {l.url}
                                </a>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
