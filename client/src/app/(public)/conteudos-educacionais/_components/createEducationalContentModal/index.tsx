'use client';

import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from '@/components/ui/command';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { api } from '@/lib/axios';
import { cn } from '@/lib/utils';
import { Check, ChevronDown, ChevronUp, CloudUpload, Plus, X } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FaRegEdit } from 'react-icons/fa';
import { toast } from 'sonner';

interface Category {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
}

interface CategoryModalProps {
    isOpen?: boolean;
    onClose?: () => void;
    onSuccess?: () => void;
    category?: Category | null;
    mode?: 'create' | 'edit';
    contentId?: string;
}

export default function EducationalContentRegistrationModal({
    isOpen: controlledOpen,
    onClose: controlledOnClose,
    onSuccess,
    category,
    mode = 'create',
    contentId,
}: CategoryModalProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const [editingContent, setEditingContent] = useState<unknown>(null);

    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen! : internalOpen;

    const closeModal = () => {
        if (isControlled && controlledOnClose) {
            controlledOnClose();
        } else {
            setInternalOpen(false);
        }
    };
    const [title, setTitle] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{
        title?: string;
        categoryId?: string;
        description?: string;
        content?: string;
    }>({});
    const { user } = useAuth();

    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
    const [categoryPopoverOpen, setCategoryPopoverOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [links, setLinks] = useState<string[]>([]);
    const [linkInput, setLinkInput] = useState('');
    const [linkError, setLinkError] = useState('');
    const [description, setDescription] = useState('');
    const [content, setContent] = useState('');

    const isEditing = mode === 'edit' || (isControlled && !!category);

    const handleEditClick = useCallback(async () => {
        if (mode === 'edit' && (contentId || category?.id)) {
            try {
                const id = contentId || category?.id;
                const response = await api.get(`/educational-contents/${id}`);
                const data = response.data || {};

                if (
                    Array.isArray(data.links) &&
                    data.links.length &&
                    typeof data.links[0] === 'object'
                ) {
                    data.links = data.links.map((link: { url?: string }) => link.url);
                }
                setEditingContent(data);
                setInternalOpen(true);
            } catch (err) {
                console.error('Erro ao buscar conteúdo:', err);
                toast.error('Erro ao carregar dados do conteúdo');
            }
        }
    }, [mode, contentId, category?.id]);

    useEffect(() => {
        if (isOpen) {
            if (mode === 'edit' && !editingContent && (contentId || category?.id)) {
                handleEditClick();
                return;
            }

            const contentToUse = editingContent || category;
            setTitle((contentToUse as { title?: string })?.title || '');
            setDescription((contentToUse as { description?: string })?.description || '');
            setContent((contentToUse as { content?: string })?.content || '');

            // Handle multiple categories
            const categoryEducationalContents = (
                contentToUse as { categoryEducationalContents?: Array<{ category: Category }> }
            )?.categoryEducationalContents;
            if (categoryEducationalContents && Array.isArray(categoryEducationalContents)) {
                const cats = categoryEducationalContents.map((cec) => cec.category).filter(Boolean);
                setSelectedCategories(cats);
            } else {
                setSelectedCategories([]);
            }

            const rawLinks = (contentToUse as { links?: unknown })?.links;
            let normalizedLinks: string[] = [];
            if (Array.isArray(rawLinks)) {
                normalizedLinks = rawLinks
                    .map((link: unknown) =>
                        typeof link === 'string' ? link : (link as { url?: string })?.url
                    )
                    .filter((link): link is string => Boolean(link));
            }
            setLinks(normalizedLinks);
            setErrors({});

            (async () => {
                try {
                    const res = await api.get('/categories');
                    setCategories(res.data || []);
                } catch {
                    console.error('Erro ao buscar categorias');
                }
            })();
        } else {
            setTitle('');
            setDescription('');
            setContent('');
            setSelectedCategories([]);
            setLinks([]);
            setErrors({});
            setSelectedFile(null);
            setFilePreview(null);
            if (mode === 'edit') {
                setEditingContent(null);
            }
        }
    }, [isOpen, category, editingContent, mode, contentId, handleEditClick]);

    const validateTitle = (value: string) => {
        if (!value.trim()) return 'Título do conteúdo é obrigatório';
        if (value.length < 5) return 'Título deve ter no mínimo 5 caracteres';
        if (value.length > 200) return 'Título deve ter no máximo 200 caracteres';
        return null;
    };

    const validateDescription = (value: string) => {
        if (!value.trim()) return 'Descrição é obrigatória';
        if (value.length < 5) return 'Descrição deve ter no mínimo 5 caracteres';
        if (value.length > 150) return 'Descrição deve ter no máximo 150 caracteres';
        return null;
    };

    const validateContent = (value: string) => {
        if (!value.trim()) return 'Conteúdo é obrigatório';
        if (value.length < 150) return 'Conteúdo deve ter no mínimo 150 caracteres';
        return null;
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const f = event.target.files?.[0] || null;

        if (!f) {
            setSelectedFile(null);
            setFilePreview(null);
            return;
        }

        // Allow only images
        if (!f.type.startsWith('image/')) {
            toast.error('Apenas arquivos de imagem são permitidos.');
            // clear the input
            try {
                event.currentTarget.value = '';
            } catch {
                /* ignore */
            }
            setSelectedFile(null);
            setFilePreview(null);
            return;
        }

        setSelectedFile(f);

        const reader = new FileReader();
        reader.onloadend = () => {
            setFilePreview(reader.result as string);
        };
        reader.readAsDataURL(f);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const titleError = validateTitle(title);
        const categoryError =
            selectedCategories.length === 0 ? 'Selecione pelo menos uma categoria' : null;
        const descriptionError = validateDescription(description);
        const contentError = validateContent(content);

        if (titleError || categoryError || descriptionError || contentError) {
            setErrors({
                title: titleError ?? undefined,
                categoryId: categoryError ?? undefined,
                description: descriptionError ?? undefined,
                content: contentError ?? undefined,
            });
            return;
        }

        setErrors({});
        setIsLoading(true);

        try {
            if (!user) {
                toast.error('Você precisa estar logado para realizar esta ação');
                return;
            }

            const categoryIds = selectedCategories.map((cat) => cat.id);

            if (selectedFile) {
                const formData = new FormData();
                formData.append('image', selectedFile);
                formData.append('title', title.trim());
                formData.append('categoryIds', JSON.stringify(categoryIds));
                formData.append('description', description);
                formData.append('content', content);
                formData.append('links', JSON.stringify(links));

                if (isEditing) {
                    const id = contentId || (editingContent as { id?: string })?.id || category?.id;
                    await api.patch(`/educational-contents/${id}`, formData);
                } else {
                    await api.post('/educational-contents', formData);
                }
            } else {
                const payload = {
                    title: title.trim(),
                    categoryIds,
                    description,
                    content,
                    links,
                };

                if (isEditing) {
                    const id = contentId || (editingContent as { id?: string })?.id || category?.id;
                    await api.patch(`/educational-contents/${id}`, payload);
                } else {
                    await api.post('/educational-contents', payload);
                }
            }

            if (isEditing) {
                toast.success('Conteúdo educacional atualizado com sucesso!');
            } else {
                toast.success('Conteúdo educacional criado com sucesso!');
            }

            onSuccess?.();
            closeModal();
        } catch (error) {
            console.error('Erro ao salvar Conteúdo Educacional:', error);

            const err = error as { response?: { status?: number; data?: { message?: unknown } } };
            const respData = err.response?.data;
            if (respData && respData.message && typeof respData.message === 'object') {
                const fieldErrors: Record<string, unknown> = {};
                if (Array.isArray(respData.message)) {
                    (
                        respData.message as Array<{
                            property?: string;
                            constraints?: Record<string, unknown>;
                        }>
                    ).forEach((messageItem) => {
                        if (messageItem.property && messageItem.constraints) {
                            const first = Object.values(messageItem.constraints)[0];
                            fieldErrors[messageItem.property] = first;
                        }
                    });
                } else {
                    Object.assign(fieldErrors, respData.message);
                }

                setErrors((previousErrors) => ({ ...previousErrors, ...fieldErrors }));
            } else if (err.response?.status === 401) {
                toast.error('Sessão expirada. Faça login novamente.');
            } else if (err.response?.status === 403) {
                toast.error('Você não tem permissão para realizar esta ação');
            } else if (err.response?.status === 409) {
                toast.error('Já existe uma Conteúdo Educacional com este nome');
            } else {
                toast.error((respData?.message as string) || 'Erro interno do servidor');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setTitle(value);

        if (errors.title && value.trim()) {
            setErrors({ ...errors, title: undefined });
        }
    };

    const addLink = (value: string) => {
        const v = value.trim();
        if (!v) return;

        try {
            new URL(v);
        } catch {
            setLinkError('URL inválida. Use https:// ou http://');
            return;
        }

        if (links.includes(v)) {
            setLinkError('Link já adicionado');
            return;
        }

        setLinks((previousLinks) => [...previousLinks, v]);
        setLinkInput('');
        setLinkError('');
    };

    const removeLink = (index: number) => {
        setLinks((previousLinks) => previousLinks.filter((_, linkIndex) => linkIndex !== index));
    };

    const handleLinkKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (linkInput.trim()) addLink(linkInput);
        }
    };

    const handleCategorySelect = (categoryId: string) => {
        const category = categories.find((cat) => cat.id === categoryId);
        if (!category) return;

        // Verificar se já está selecionada
        if (selectedCategories.some((selected) => selected.id === categoryId)) {
            return;
        }

        const newSelectedCategories = [...selectedCategories, category];
        setSelectedCategories(newSelectedCategories);

        setCategoryPopoverOpen(false);
    };

    const handleCategoryRemove = (categoryId: string) => {
        setSelectedCategories(selectedCategories.filter((cat) => cat.id !== categoryId));
    };

    const availableCategories = categories.filter(
        (cat) => !selectedCategories.some((selected) => selected.id === cat.id)
    );

    const removeFile = () => {
        setSelectedFile(null);
        setFilePreview(null);
        // clear native input so selecting the same file again will fire change
        try {
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch {
            /* ignore */
        }
    };

    const CategoryTag = ({ title, onRemove }: { title: string; onRemove: () => void }) => (
        <div className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md text-sm">
            <span>{title}</span>
            <button type="button" onClick={onRemove} className="hover:bg-primary/20 rounded p-0.5">
                <X className="w-3 h-3" />
            </button>
        </div>
    );

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (isControlled && controlledOnClose) {
                    if (!open) controlledOnClose();
                } else {
                    setInternalOpen(open);
                }
            }}
        >
            {!isControlled && (
                <DialogTrigger asChild>
                    {mode === 'edit' ? (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleEditClick();
                            }}
                            className="cursor-pointer hover:text-primary hover:bg-primary/10 h-8 w-8 p-0 text-gray-400"
                            title="Editar conteúdo"
                        >
                            <FaRegEdit className="h-3.5 w-3.5 text-primary cursor-pointer" />
                        </Button>
                    ) : (
                        <Button className="bg-primary hover:bg-hover inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-white transition-colors sm:w-auto whitespace-nowrap">
                            <Plus className="h-4 w-4" />
                            Cadastrar Conteúdo
                        </Button>
                    )}
                </DialogTrigger>
            )}
            <DialogContent className="[&>button]:hover:bg-primary [&>button]:hover:text-white [&>button]:transition [&>button]:ease-in-out [&>button]:duration [&>button]:rounded-md [&>button]:p-2 [&>button]:cursor-pointer mx-auto md:min-w-3xl lg:min-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>
                        {isEditing
                            ? 'Editar Conteúdo Educacional'
                            : 'Cadastrar Conteúdo Educacional'}
                    </DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Prencha os campos abaixo com as informações que deseja editar.'
                            : 'Prencha os campos abaixo com as informações necessárias para cadastro.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="contentTitle" className="text-sm font-medium">
                            Título do Conteúdo *
                        </Label>
                        <Input
                            id="contentTitle"
                            type="text"
                            value={title}
                            onChange={handleTitleChange}
                            placeholder="Ex: Amamentação, Cuidados, Parto..."
                            disabled={isLoading}
                            className={errors.title ? 'border-red-500' : ''}
                            maxLength={200}
                        />
                        {errors.title && (
                            <span className="text-red-500 text-sm">{errors.title}</span>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Categorias *</Label>
                        <div className="space-y-2">
                            {/* Tags das categorias selecionadas */}
                            {selectedCategories.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {selectedCategories.map((category) => (
                                        <CategoryTag
                                            key={category.id}
                                            title={category.title}
                                            onRemove={() => handleCategoryRemove(category.id)}
                                        />
                                    ))}
                                </div>
                            )}

                            <Popover
                                open={categoryPopoverOpen}
                                onOpenChange={setCategoryPopoverOpen}
                            >
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={categoryPopoverOpen}
                                        className={cn(
                                            'w-full justify-between hover:bg-white cursor-pointer hover:border-primary font-normal',
                                            errors.categoryId &&
                                                'border-destructive focus:border-destructive'
                                        )}
                                    >
                                        Selecione as categorias
                                        {categoryPopoverOpen ? (
                                            <ChevronUp className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        ) : (
                                            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Buscar categorias..." />
                                        <CommandEmpty>Nenhuma categoria encontrada.</CommandEmpty>
                                        <CommandGroup>
                                            {availableCategories.map((category) => (
                                                <CommandItem
                                                    key={category.id}
                                                    value={category.title}
                                                    onSelect={() =>
                                                        handleCategorySelect(category.id)
                                                    }
                                                    className="cursor-pointer"
                                                >
                                                    <Check
                                                        className={cn(
                                                            'mr-2 h-4 w-4',
                                                            selectedCategories.some(
                                                                (selected) =>
                                                                    selected.id === category.id
                                                            )
                                                                ? 'opacity-100'
                                                                : 'opacity-0'
                                                        )}
                                                    />
                                                    {category.title}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                        {errors.categoryId && (
                            <span className="text-red-500 text-sm">{errors.categoryId}</span>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-sm font-medium">
                            Descrição *
                        </Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Digite uma breve descrição do conteúdo"
                            rows={3}
                            className={errors.description ? 'border-red-500' : ''}
                            maxLength={200}
                        />
                        {errors.description && (
                            <span className="text-red-500 text-sm">{errors.description}</span>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="content" className="text-sm font-medium">
                            Conteúdo *
                        </Label>
                        <Textarea
                            id="content"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Digite o conteúdo completo"
                            rows={8}
                            className={errors.content ? 'border-red-500' : ''}
                        />
                        {errors.content && (
                            <span className="text-red-500 text-sm">{errors.content}</span>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Imagem (opcional)</Label>
                        {filePreview ? (
                            <div className="relative w-32 h-32">
                                <Image
                                    src={filePreview}
                                    alt="Preview"
                                    className="w-full h-full object-cover rounded-lg border border-gray-300"
                                    width={128}
                                    height={128}
                                />
                                <button
                                    type="button"
                                    onClick={removeFile}
                                    className="absolute -top-2 -right-2 bg-primary cursor-pointer text-white rounded-full p-1 hover:bg-hover transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <label className="flex items-center justify-center hover:border-primary transition ease-in-out duration-200 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-4">
                                <div className="flex flex-col items-center space-y-2">
                                    <CloudUpload className="w-8 h-8 text-gray-400" />
                                    <span className="text-sm text-gray-600 text-center">
                                        Clique para selecionar um arquivo
                                    </span>
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    onChange={handleFileChange}
                                    className="hidden"
                                    accept="image/*"
                                />
                            </label>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Links relacionados (opcional)</Label>
                        <div className="flex space-x-2">
                            <div className="flex-1">
                                <Input
                                    value={linkInput}
                                    onChange={(e) => {
                                        setLinkInput(e.target.value);
                                        if (linkError) setLinkError('');
                                    }}
                                    onKeyDown={handleLinkKeyDown}
                                    placeholder="https://exemplo.com"
                                    className={linkError ? 'border-red-500' : ''}
                                />
                                {linkError && (
                                    <span className="text-red-500 text-sm">{linkError}</span>
                                )}
                            </div>
                            <Button
                                type="button"
                                onClick={() => addLink(linkInput)}
                                variant="outline"
                                className="cursor-pointer"
                            >
                                <Plus className="w-4 h-4" />
                            </Button>
                        </div>

                        {links.length > 0 && (
                            <div className="space-y-2 mt-4">
                                <span className="text-sm font-medium">Links adicionados:</span>
                                {links.map((link, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
                                    >
                                        <div className="flex items-center space-x-2">
                                            <span className="text-sm text-blue-600 hover:underline">
                                                {link}
                                            </span>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => removeLink(index)}
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end space-x-4 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={closeModal}
                            disabled={isLoading}
                            className="cursor-pointer hover:bg-gray-200"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="cursor-pointer bg-primary hover:bg-hover"
                        >
                            {isLoading
                                ? 'Salvando...'
                                : isEditing
                                  ? 'Atualizar Conteúdo'
                                  : 'Criar Conteúdo'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
