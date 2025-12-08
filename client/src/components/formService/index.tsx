'use client';

import CategoryTag from '@/app/(private)/(admin)/categorias/_components/categoryTag';
import DeleteModal from '@/components/deleteModal';
import ServiceImageUpload from '@/components/serviceImageUpload';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
} from '@/components/ui/command';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useInvalidateServices } from '@/hooks/use-services';
import { api } from '@/lib/axios';
import { cn } from '@/lib/utils';
import {
    ServiceFormData,
    defaultServiceValues,
    serviceFormSchema,
} from '@/validations/serviceValidations';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { asAxiosError } from '@/types/axios-error';
import { BackButton } from '../backButton';
import { Textarea } from '../ui/textarea';

interface Category {
    id: string;
    title: string;
}

interface Service {
    id: string;
    title: string;
    description: string;
    prerequisite?: string;
    value: number;
    duration: number;
    modality: 'PRESENCIAL' | 'ONLINE' | 'HIBRIDO';
    imageUrl?: string;
    categories?: Category[];
}

interface FormServiceProps {
    mode: 'create' | 'edit';
    service?: Service;
}

const modalityOptions = [
    { id: 'PRESENCIAL', title: 'Presencial' },
    { id: 'ONLINE', title: 'Online' },
    { id: 'HIBRIDO', title: 'Híbrido' },
];

export default function FormService({ mode, service }: FormServiceProps) {
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
    const [serviceImage, setServiceImage] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);

    const [categoryPopoverOpen, setCategoryPopoverOpen] = useState(false);

    const router = useRouter();
    const invalidateServices = useInvalidateServices();

    const form = useForm<ServiceFormData>({
        resolver: zodResolver(serviceFormSchema),
        defaultValues: defaultServiceValues,
        mode: 'onChange',
    });

    // Carregar categorias disponíveis
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await api.get('/categories');
                setCategories(response.data);
            } catch (error) {
                console.error('Erro ao buscar categorias:', error);
                toast.error('Erro ao carregar categorias');
            }
        };

        fetchCategories();
    }, []);

    // Preencher formulário no modo de edição
    useEffect(() => {
        if (mode === 'edit' && service) {
            form.reset({
                title: service.title,
                description: service.description,
                prerequisites: service.prerequisite || '',
                price: service.value.toString(),
                duration: service.duration.toString(),
                modality: service.modality,
                categories: service.categories?.map((cat) => cat.id) || [],
            });

            if (service.categories) {
                setSelectedCategories(service.categories);
            }

            if (service.imageUrl) {
                setImagePreview(service.imageUrl);
            }
        }
    }, [mode, service, form]);

    const handleCategorySelect = (categoryId: string) => {
        const category = categories.find((cat) => cat.id === categoryId);
        if (!category) return;

        // Verificar se já está selecionada
        if (selectedCategories.some((selected) => selected.id === categoryId)) {
            return;
        }

        const newSelectedCategories = [...selectedCategories, category];
        setSelectedCategories(newSelectedCategories);

        // Atualizar o form
        const categoryIds = newSelectedCategories.map((cat) => cat.id);
        form.setValue('categories', categoryIds);

        setCategoryPopoverOpen(false);
    };

    const handleCategoryRemove = (categoryId: string) => {
        const newSelectedCategories = selectedCategories.filter((cat) => cat.id !== categoryId);
        setSelectedCategories(newSelectedCategories);

        // Atualizar o form
        const categoryIds = newSelectedCategories.map((cat) => cat.id);
        form.setValue('categories', categoryIds);
    };

    const checkServiceTitleExists = async (title: string): Promise<boolean> => {
        try {
            const response = await api.get('/services');
            const services = response.data;

            // Verificar se já existe um serviço com este título
            const exists = services.some(
                (s: { title: string }) => s.title.toLowerCase().trim() === title.toLowerCase().trim()
            );

            return exists;
        } catch (error) {
            console.error('Erro ao verificar título:', error);
            return false;
        }
    };

    // Agora substitua a função onSubmit por esta:

    const onSubmit = async (data: ServiceFormData) => {
        setIsLoading(true);

        try {
            console.log('Dados do formulário:', data);

            // Validação de categorias ANTES de enviar
            if (selectedCategories.length === 0) {
                form.setError('categories', {
                    type: 'manual',
                    message: 'Selecione pelo menos uma categoria',
                });
                setIsLoading(false);
                return;
            }

            // Validar título (APENAS em modo create)
            if (mode === 'create') {
                const titleExists = await checkServiceTitleExists(data.title);
                if (titleExists) {
                    form.setError('title', {
                        type: 'manual',
                        message: 'Já existe um serviço com este título. Escolha outro.',
                    });
                    toast.error('Título já existe! Escolha um nome diferente.');
                    setIsLoading(false);
                    return;
                }
            }

            // Validar título em modo edit (se mudou o título)
            if (mode === 'edit' && service) {
                if (data.title !== service.title) {
                    const titleExists = await checkServiceTitleExists(data.title);
                    if (titleExists) {
                        form.setError('title', {
                            type: 'manual',
                            message: 'Já existe outro serviço com este título.',
                        });
                        toast.error('Título já existe! Escolha um nome diferente.');
                        setIsLoading(false);
                        return;
                    }
                }
            }

            const formData = new FormData();
            formData.append('title', data.title);
            formData.append('description', data.description);
            if (data.prerequisites) {
                formData.append('prerequisite', data.prerequisites);
            }
            formData.append('value', Number(data.price).toString());
            formData.append('duration', Number(data.duration).toString());
            formData.append('modality', data.modality);

            if (mode === 'create') {
                formData.append('active', 'true');
            }

            if (serviceImage) {
                formData.append('image', serviceImage);
            }

            console.log('FormData sendo enviado:');
            for (const [key, value] of formData.entries()) {
                console.log(key, value);
            }

            let serviceResponse;
            if (mode === 'create') {
                try {
                    serviceResponse = await api.post('/services', formData, {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                        },
                    });

                    const serviceId = serviceResponse.data.id;

                    // Associar categorias
                    for (const categoryId of data.categories) {
                        try {
                            await api.post(`/services/${serviceId}/categories/${categoryId}`);
                        } catch (error) {
                            console.error(`Erro ao associar categoria ${categoryId}:`, error);
                        }
                    }

                    toast.success('Serviço cadastrado com sucesso!');

                    // Invalidar cache dos serviços para atualizar a lista
                    invalidateServices();

                    router.push('/servicos');
                } catch (error: unknown) {
                    const err = asAxiosError(error);
                    console.error('Erro completo:', error);
                    console.error(
                        'Erro ao criar serviço:',
                        err?.response?.status,
                        err?.response?.data
                    );

                    if (err?.response?.status === 409) {
                        form.setError('title', {
                            type: 'manual',
                            message: 'Este título já existe. Tente outro.',
                        });
                        toast.error('Título duplicado! Já existe um serviço com este nome.');
                    } else if (err?.response?.status === 403) {
                        toast.error('Você não tem permissão para criar serviços');
                    } else if (err?.response?.status === 400) {
                        const errorMessage = err?.response?.data?.message || 'Dados inválidos';
                        toast.error(`Validação: ${errorMessage}`);
                    } else {
                        const errorMsg = err?.message || 'Tente novamente';
                        toast.error(`Erro ao cadastrar: ${errorMsg}`);
                    }
                }
            } else if (service) {
                try {
                    serviceResponse = await api.patch(`/services/${service.id}`, formData, {
                        headers: {
                            'Content-Type': 'multipart/form-data',
                        },
                    });

                    // Remover categorias antigas
                    try {
                        const existingCategories = await api.get(
                            `/services/${service.id}/categories`
                        );
                        for (const category of existingCategories.data) {
                            await api.delete(`/services/${service.id}/categories/${category.id}`);
                        }
                    } catch (error) {
                        console.error('Erro ao remover categorias:', error);
                    }

                    // Adicionar novas categorias
                    for (const categoryId of data.categories) {
                        try {
                            await api.post(`/services/${service.id}/categories/${categoryId}`);
                        } catch (error) {
                            console.error(`Erro ao associar categoria ${categoryId}:`, error);
                        }
                    }

                    toast.success('Serviço atualizado com sucesso!');

                    // Invalidar cache dos serviços para atualizar a lista
                    invalidateServices();

                    router.push('/servicos');
                } catch (error: unknown) {
                    const err = asAxiosError(error);
                    console.error(
                        'Erro ao atualizar:',
                        err?.response?.status,
                        err?.response?.data
                    );

                    if (err?.response?.status === 409) {
                        form.setError('title', {
                            type: 'manual',
                            message: 'Este título já existe. Tente outro.',
                        });
                        toast.error('Título já utilizado por outro serviço!');
                    } else if (err?.response?.status === 403) {
                        toast.error('Você não tem permissão para atualizar este serviço');
                    } else if (err?.response?.status === 400) {
                        const errorMessage = err?.response?.data?.message || 'Dados inválidos';
                        toast.error(`Validação: ${errorMessage}`);
                    } else {
                        const errorMsg = err?.message || 'Tente novamente';
                        toast.error(`Erro: ${errorMsg}`);
                    }
                }
            }
        } catch (error) {
            console.error('Erro inesperado:', error);
            toast.error('Erro inesperado. Tente novamente.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteSuccess = () => {
        // Invalidar cache dos serviços para atualizar a lista
        invalidateServices();

        router.push('/servicos');
    };

    // Categorias disponíveis para seleção (não selecionadas ainda)
    const availableCategories = categories.filter(
        (cat) => !selectedCategories.some((selected) => selected.id === cat.id)
    );

    return (
        <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-4xl">
                    {/* Header */}
                    <div className="mb-6">
                        <BackButton needLoading />

                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            {mode === 'create' ? 'Cadastrar serviço' : 'Editar serviço'}
                        </h1>
                        <p className="mt-1 text-gray-600">
                            Preencha os campos abaixo com as informações necessárias
                        </p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            <div className="rounded-lg border bg-white p-6 shadow-sm">
                                <ServiceImageUpload
                                    imageUrl={imagePreview}
                                    onChange={(file: File | null) => {
                                        setServiceImage(file);
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onloadend = () => {
                                                setImagePreview(reader.result as string);
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                            </div>

                            <div className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
                                <FormField
                                    control={form.control}
                                    name="title"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Título</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Digite o nome do serviço..."
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="categories"
                                    render={({ fieldState }) => (
                                        <FormItem className="cursor-pointer">
                                            <FormLabel>Categorias</FormLabel>
                                            <FormControl>
                                                <div className="space-y-2">
                                                    {/* Tags das categorias selecionadas */}
                                                    {selectedCategories.length > 0 && (
                                                        <div className="flex flex-wrap gap-2">
                                                            {selectedCategories.map((category) => (
                                                                <CategoryTag
                                                                    key={category.id}
                                                                    title={category.title}
                                                                    onRemove={() =>
                                                                        handleCategoryRemove(
                                                                            category.id
                                                                        )
                                                                    }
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
                                                                    fieldState.error &&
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
                                                        <PopoverContent
                                                            className="w-[400px] p-0"
                                                            align="start"
                                                        >
                                                            <Command>
                                                                <CommandInput placeholder="Buscar categorias..." />
                                                                <CommandEmpty>
                                                                    Nenhuma categoria encontrada.
                                                                </CommandEmpty>
                                                                <CommandGroup>
                                                                    {availableCategories.map(
                                                                        (category) => (
                                                                            <CommandItem
                                                                                key={category.id}
                                                                                value={
                                                                                    category.title
                                                                                }
                                                                                onSelect={() =>
                                                                                    handleCategorySelect(
                                                                                        category.id
                                                                                    )
                                                                                }
                                                                                className="cursor-pointer"
                                                                            >
                                                                                <Check
                                                                                    className={cn(
                                                                                        'mr-2 h-4 w-4',
                                                                                        selectedCategories.some(
                                                                                            (
                                                                                                selected
                                                                                            ) =>
                                                                                                selected.id ===
                                                                                                category.id
                                                                                        )
                                                                                            ? 'opacity-100'
                                                                                            : 'opacity-0'
                                                                                    )}
                                                                                />
                                                                                {category.title}
                                                                            </CommandItem>
                                                                        )
                                                                    )}
                                                                </CommandGroup>
                                                            </Command>
                                                        </PopoverContent>
                                                    </Popover>
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Descrição</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Descreva o serviço..."
                                                    rows={4}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="prerequisites"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Pré-requisitos (Opcional)</FormLabel>
                                            <FormControl>
                                                <Textarea
                                                    placeholder="Descreva os pré-requisitos necessários..."
                                                    rows={3}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <FormField
                                        control={form.control}
                                        name="price"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Valor (R$)</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        placeholder="0.00"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                    <FormField
                                        control={form.control}
                                        name="duration"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Duração (minutos)</FormLabel>
                                                <FormControl>
                                                    <Input
                                                        type="number"
                                                        min="1"
                                                        placeholder="60"
                                                        {...field}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="modality"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Modalidade</FormLabel>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger className="w-full cursor-pointer border focus:border-primary focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/50 data-[state=open]:border-primary">
                                                            <SelectValue placeholder="Selecione a modalidade" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {modalityOptions.map((option) => (
                                                            <SelectItem
                                                                className="cursor-pointer"
                                                                key={option.id}
                                                                value={option.id}
                                                            >
                                                                {option.title}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            {mode === 'create' ? (
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="bg-primary hover:bg-hover cursor-pointer p-6 w-full text-lg"
                                >
                                    {isLoading ? (
                                        <div className="flex items-center gap-2">
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                            Cadastrando...
                                        </div>
                                    ) : (
                                        'Cadastrar'
                                    )}
                                </Button>
                            ) : (
                                <div className="grid grid-cols-2 gap-3">
                                    <DeleteModal
                                        type="service"
                                        triggerVariant="button"
                                        triggerText="Excluir"
                                        triggerClassName="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                                        disabled={isLoading}
                                        onSuccess={handleDeleteSuccess}
                                        item={
                                            service
                                                ? {
                                                      id: service.id,
                                                      name: service.title,
                                                  }
                                                : undefined
                                        }
                                    />

                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="bg-primary hover:bg-hover cursor-pointer"
                                    >
                                        {isLoading ? (
                                            <div className="flex items-center gap-2">
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                                                Atualizando...
                                            </div>
                                        ) : (
                                            'Atualizar'
                                        )}
                                    </Button>
                                </div>
                            )}
                        </form>
                    </Form>
                </div>
            </div>
        </div>
    );
}
