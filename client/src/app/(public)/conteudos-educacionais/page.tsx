'use client';

import { EducationContentCard } from '@/app/(public)/conteudos-educacionais/_components/EducationContentCard';
import { EducationalContentHeader } from '@/app/(public)/conteudos-educacionais/_components/EducationalContentHeader';
import EducationalContentRegistrationModal from '@/app/(public)/conteudos-educacionais/_components/createEducationalContentModal';
import { CategoryFilter } from '@/components/CategoryFilter';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/hooks/use-auth';
import { EducationalContentItem } from '@/interfaces/EducationContent/education-content-item';
import { api } from '@/lib/axios';
import { asAxiosError } from '@/types/axios-error';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

export default function EducationalContent() {
    const { user, loading } = useAuth();
    const [items, setItems] = useState<EducationalContentItem[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingContent, setEditingContent] = useState<EducationalContentItem | null>(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletingContent, setDeletingContent] = useState<EducationalContentItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirmDelete = async () => {
        if (!deletingContent) return;
        setIsDeleting(true);
        try {
            await api.delete(`/educational-contents/${deletingContent.id}`);
            toast.success('Conteúdo excluído com sucesso!');
            await fetchEducationalContents();
        } catch (err) {
            console.error('Erro ao excluir conteúdo:', err);
            toast.error('Erro ao excluir conteúdo');
        } finally {
            setIsDeleting(false);
            setIsDeleteModalOpen(false);
            setDeletingContent(null);
        }
    };

    const fetchEducationalContents = async () => {
        try {
            const res = await api.get('/educational-contents');
            const fetchedItems: EducationalContentItem[] = res.data || [];

            setItems(fetchedItems);

            const userIds = Array.from(
                new Set(fetchedItems.map((it) => it.userId).filter(Boolean))
            );
            if (userIds.length) {
                const usersMap: Record<string, { name?: string; imageUrl?: string | null }> = {};
                await Promise.all(
                    userIds.map(async (uid) => {
                        try {
                            const r = await api.get(`/users/${uid}`);
                            usersMap[uid] = r.data || {};
                        } catch {
                            usersMap[uid] = {};
                        }
                    })
                );
                (window as unknown as Record<string, unknown>).__educational_users_map = usersMap;
                setItems((s) => (s ? [...s] : s));
            }
        } catch (error) {
            console.error('Erro ao buscar conteúdos:', error);
            const err = asAxiosError(error);
            const message = err?.response?.data?.message;
            setError(
                typeof message === 'string'
                    ? message
                    : Array.isArray(message)
                      ? message.join(', ')
                      : 'Erro ao carregar conteúdos'
            );
        }
    };

    useEffect(() => {
        let mounted = true;

        if (loading) {
            return () => {
                mounted = false;
            };
        }

        (async () => {
            if (!mounted) return;
            await fetchEducationalContents();
        })();

        return () => {
            mounted = false;
        };
    }, [user?.sub, user?.role, loading]);

    // Escutar eventos de criação de conteúdo para atualizar a lista
    useEffect(() => {
        const handleContentCreated = () => {
            fetchEducationalContents();
        };

        window.addEventListener('educationalContentCreated', handleContentCreated);

        return () => {
            window.removeEventListener('educationalContentCreated', handleContentCreated);
        };
    }, []);

    const canManage = !!(user && (user.role === 'ADMIN' || user.role === 'NURSE'));

    return (
        <div className="min-h-screen bg-gray-50 pt-16 pl-0 sm:pt-0">
            <div className="p-4 sm:p-6 lg:p-8 pr-4 sm:pr-6 lg:pr-8">
                <div className="mx-auto max-w-7xl w-full">
                    {/* Header */}
                    <div className="mb-8">
                        <EducationalContentHeader
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            showCreateButton={canManage}
                        />
                    </div>

                    <CategoryFilter
                        selectedCategoryId={selectedCategoryId}
                        setSelectedCategoryId={setSelectedCategoryId}
                    />

                    {items === null ? (
                        <div className="mt-6 text-center text-sm text-gray-500">
                            Carregando conteúdos...
                        </div>
                    ) : error ? (
                        <div className="mt-6 text-center text-sm text-red-500">{error}</div>
                    ) : items.length === 0 ? (
                        <div className="mt-6 text-center text-sm text-gray-500">
                            Nenhum conteúdo cadastrado.
                        </div>
                    ) : (
                        (() => {
                            const filteredItems = items.filter((it) => {
                                if (
                                    selectedCategoryId &&
                                    !it.categoryEducationalContents?.some(
                                        (cec) => cec.categoryId === selectedCategoryId
                                    )
                                )
                                    return false;

                                if (!searchQuery || searchQuery.trim() === '') return true;
                                const q = searchQuery.trim().toLowerCase();
                                const title = (it.title || '').toLowerCase();
                                const words = q.split(/\s+/).filter(Boolean);
                                if (words.length === 0) return true;

                                if (words.length === 1) {
                                    return title.includes(words[0]);
                                }

                                return title.includes(q);
                            });

                            if (filteredItems.length === 0) {
                                return (
                                    <div className="py-12 text-center">
                                        <h3 className="mb-2 text-lg font-medium text-gray-900">
                                            Nenhum conteúdo encontrado
                                        </h3>
                                        <p className="text-gray-500">
                                            Tente ajustar os filtros ou a busca
                                        </p>
                                    </div>
                                );
                            }

                            return (
                                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {filteredItems.map((it) => {
                                        const usersMap: Record<
                                            string,
                                            { name?: string; imageUrl?: string | null }
                                        > =
                                            ((window as unknown as Record<string, unknown>)
                                                .__educational_users_map as Record<
                                                string,
                                                { name?: string; imageUrl?: string | null }
                                            >) || {};
                                        const author = usersMap[it.userId] || {};

                                        const date = new Date(it.createdAt);
                                        const monthNames = [
                                            'jan',
                                            'fev',
                                            'mar',
                                            'abr',
                                            'mai',
                                            'jun',
                                            'jul',
                                            'ago',
                                            'set',
                                            'out',
                                            'nov',
                                            'dez',
                                        ];
                                        const formatted = `${monthNames[date.getMonth()]}/${date.getFullYear()}`;

                                        return (
                                            <EducationContentCard
                                                key={it.id}
                                                id={it.id}
                                                contentImage={it.imageUrl || '/GestarMaisLogo.png'}
                                                title={it.title}
                                                description={it.description}
                                                nurseImage={author.imageUrl}
                                                nurseName={author.name || 'Autor'}
                                                userId={it.userId}
                                                date={formatted}
                                                onEditSuccess={async () => {
                                                    await fetchEducationalContents();
                                                }}
                                                onDeleteSuccess={async () => {
                                                    await fetchEducationalContents();
                                                }}
                                            />
                                        );
                                    })}
                                </div>
                            );
                        })()
                    )}
                    <EducationalContentRegistrationModal
                        isOpen={isEditModalOpen}
                        onClose={() => {
                            setIsEditModalOpen(false);
                            setEditingContent(null);
                        }}
                        onSuccess={async () => {
                            await fetchEducationalContents();
                            setIsEditModalOpen(false);
                            setEditingContent(null);
                        }}
                        category={editingContent}
                    />
                    <AlertDialog
                        open={isDeleteModalOpen}
                        onOpenChange={(open) => {
                            if (!open) {
                                setIsDeleteModalOpen(false);
                                setDeletingContent(null);
                            }
                        }}
                    >
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    Esta ação não pode ser desfeita. Isso excluirá permanentemente o
                                    conteúdo{' '}
                                    <span className="font-medium">
                                        &quot;{deletingContent?.title}&quot;
                                    </span>
                                    .
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel className="hover:bg-muted cursor-pointer bg-white">
                                    Cancelar
                                </AlertDialogCancel>
                                <AlertDialogAction
                                    onClick={handleConfirmDelete}
                                    disabled={isDeleting}
                                    className="bg-destructive hover:bg-destructive/90 cursor-pointer text-white"
                                >
                                    {isDeleting ? 'Excluindo...' : 'Excluir'}
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </div>
    );
}
