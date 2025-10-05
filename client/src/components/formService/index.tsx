'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { api } from '@/lib/axios'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import ServiceImageUpload from '@/components/serviceImageUpload'
import CategoryTag from '@/components/categoryTag'
import OptionSelector from '@/components/optionSelector'
import DeleteServiceModal from '@/components/deleteServiceModal'
import {
    serviceFormSchema,
    ServiceFormData,
    defaultServiceValues,
} from '@/validations/serviceValidations'

interface Category {
    id: string
    title: string
}

interface Service {
    id: string
    title: string
    description: string
    prerequisite?: string // Backend retorna 'prerequisite' não 'prerequisites'
    value: number // Backend retorna 'value' não 'price'
    duration: number // Backend retorna 'duration' não 'durationMinutes'
    modality: 'PRESENCIAL' | 'ONLINE' | 'HIBRIDO'
    imageUrl?: string
    categories?: Category[]
}

interface FormServiceProps {
    mode: 'create' | 'edit'
    service?: Service
}

const modalityOptions = [
    { id: 'PRESENCIAL', title: 'Presencial' },
    { id: 'ONLINE', title: 'Online' },
    { id: 'HIBRIDO', title: 'Híbrido' },
]

export default function FormService({ mode, service }: FormServiceProps) {
    const [categories, setCategories] = useState<Category[]>([])
    const [selectedCategories, setSelectedCategories] = useState<Category[]>([])
    const [serviceImage, setServiceImage] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string>('')
    const [isLoading, setIsLoading] = useState(false)
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

    const router = useRouter()

    const form = useForm<ServiceFormData>({
        resolver: zodResolver(serviceFormSchema),
        defaultValues: defaultServiceValues,
        mode: 'onChange',
    })

    // Carregar categorias disponíveis
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await api.get('/categories')
                setCategories(response.data)
            } catch (error) {
                console.error('Erro ao buscar categorias:', error)
                toast.error('Erro ao carregar categorias')
            }
        }

        fetchCategories()
    }, [])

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
            })

            if (service.categories) {
                setSelectedCategories(service.categories)
            }

            // Definir preview da imagem para edição
            if (service.imageUrl) {
                setImagePreview(service.imageUrl)
            }
        }
    }, [mode, service, form])

    const handleCategorySelect = (category: Category) => {
        const newSelectedCategories = [...selectedCategories, category]
        setSelectedCategories(newSelectedCategories)

        // Atualizar o form
        const categoryIds = newSelectedCategories.map((cat) => cat.id)
        form.setValue('categories', categoryIds)
    }

    const handleCategoryRemove = (categoryId: string) => {
        const newSelectedCategories = selectedCategories.filter((cat) => cat.id !== categoryId)
        setSelectedCategories(newSelectedCategories)

        // Atualizar o form
        const categoryIds = newSelectedCategories.map((cat) => cat.id)
        form.setValue('categories', categoryIds)
    }

    const handleModalitySelect = (modality: any) => {
        form.setValue('modality', modality.id as 'PRESENCIAL' | 'ONLINE' | 'HIBRIDO')
    }

    const onSubmit = async (data: ServiceFormData) => {
        setIsLoading(true)

        try {
            console.log('Dados do formulário:', data)

            const formData = new FormData()
            formData.append('title', data.title)
            formData.append('description', data.description)
            if (data.prerequisites) {
                formData.append('prerequisite', data.prerequisites)
            }
            formData.append('value', Number(data.price).toString())
            formData.append('duration', Number(data.duration).toString())
            formData.append('modality', data.modality)
            formData.append('active', 'true')

            if (serviceImage) {
                formData.append('image', serviceImage)
            }

            // Debug: mostrar conteúdo do FormData
            console.log('FormData sendo enviado:')
            for (let [key, value] of formData.entries()) {
                console.log(key, value)
            }

            let serviceResponse
            if (mode === 'create') {
                serviceResponse = await api.post('/services', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                })

                // Associar categorias ao serviço criado
                const serviceId = serviceResponse.data.id
                for (const categoryId of data.categories) {
                    try {
                        await api.post(`/services/${serviceId}/categories/${categoryId}`)
                    } catch (error) {
                        console.error(`Erro ao associar categoria ${categoryId}:`, error)
                    }
                }

                toast.success('Serviço cadastrado com sucesso!')
            } else if (service) {
                serviceResponse = await api.patch(`/services/${service.id}`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                })

                // Reassociar categorias - primeiro remover todas as existentes
                try {
                    const existingCategories = await api.get(`/services/${service.id}/categories`)
                    for (const category of existingCategories.data) {
                        await api.delete(`/services/${service.id}/categories/${category.id}`)
                    }
                } catch (error) {
                    console.error('Erro ao remover categorias existentes:', error)
                }

                // Adicionar as novas categorias
                for (const categoryId of data.categories) {
                    try {
                        await api.post(`/services/${service.id}/categories/${categoryId}`)
                    } catch (error) {
                        console.error(`Erro ao associar categoria ${categoryId}:`, error)
                    }
                }

                toast.success('Serviço atualizado com sucesso!')
            }

            // Redirecionar para página de serviços
            router.push('/servicos')
        } catch (error: any) {
            console.error('Erro ao salvar serviço:', error)
            console.error('Resposta do erro:', error.response?.data)

            if (error.response?.status === 409) {
                toast.error('Já existe um serviço com este título')
            } else if (error.response?.status === 403) {
                toast.error('Você não tem permissão para realizar esta ação')
            } else if (error.response?.status === 400) {
                const errorMessage = error.response?.data?.message || 'Dados inválidos'
                toast.error(`Erro de validação: ${errorMessage}`)
            } else {
                toast.error(
                    mode === 'create' ? 'Erro ao cadastrar serviço' : 'Erro ao atualizar serviço'
                )
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = () => {
        setIsDeleteModalOpen(true)
    }

    const handleDeleteSuccess = () => {
        setIsDeleteModalOpen(false)
        router.push('/servicos')
    }

    const selectedModality = modalityOptions.find((opt) => opt.id === form.watch('modality'))

    return (
        <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-4xl">
                    {/* Header */}
                    <div className="mb-6">
                        <button
                            onClick={() => router.back()}
                            className="text-primary hover:text-primary/80 mb-4 flex items-center gap-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Voltar
                        </button>

                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            {mode === 'create' ? 'Cadastrar serviço' : 'Editar serviço'}
                        </h1>
                        <p className="mt-1 text-gray-600">
                            Preencha os campos abaixo com as informações necessárias
                        </p>
                    </div>

                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                            {/* Upload de Imagem */}
                            <div className="rounded-lg border bg-white p-6 shadow-sm">
                                <ServiceImageUpload
                                    imageUrl={imagePreview}
                                    onChange={(file: File | null) => {
                                        setServiceImage(file)
                                        if (file) {
                                            const reader = new FileReader()
                                            reader.onloadend = () => {
                                                setImagePreview(reader.result as string)
                                            }
                                            reader.readAsDataURL(file)
                                        }
                                    }}
                                />
                            </div>

                            <div className="space-y-4 rounded-lg border bg-white p-6 shadow-sm">
                                {/* Título */}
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

                                {/* Categorias */}
                                <FormField
                                    control={form.control}
                                    name="categories"
                                    render={() => (
                                        <FormItem>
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

                                                    {/* Selector de categorias */}
                                                    <OptionSelector
                                                        label="Categorias"
                                                        options={categories}
                                                        selectedOptions={selectedCategories}
                                                        onSelect={handleCategorySelect}
                                                        placeholder="Selecione as categorias"
                                                        multiple={true}
                                                    />
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Descrição */}
                                <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Descrição</FormLabel>
                                            <FormControl>
                                                <textarea
                                                    placeholder="Descreva o serviço..."
                                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full resize-none rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                                    rows={4}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                {/* Pré-requisitos */}
                                <FormField
                                    control={form.control}
                                    name="prerequisites"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Pré-requisitos (Opcional)</FormLabel>
                                            <FormControl>
                                                <textarea
                                                    placeholder="Descreva os pré-requisitos necessários..."
                                                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full resize-none rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                                    rows={3}
                                                    {...field}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    {/* Valor */}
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

                                    {/* Duração */}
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

                                    {/* Modalidade */}
                                    <FormField
                                        control={form.control}
                                        name="modality"
                                        render={() => (
                                            <FormItem>
                                                <FormLabel>Modalidade</FormLabel>
                                                <FormControl>
                                                    <OptionSelector
                                                        label="Modalidade"
                                                        options={modalityOptions}
                                                        selectedOptions={
                                                            selectedModality
                                                                ? [selectedModality]
                                                                : []
                                                        }
                                                        onSelect={handleModalitySelect}
                                                        placeholder="Selecione a modalidade"
                                                        multiple={false}
                                                    />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Botões */}
                            {mode === 'create' ? (
                                /* Modo cadastro - botão ocupa largura total */
                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="bg-primary hover:bg-primary/90 w-full"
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
                                /* Modo edição - botões dividem largura igualmente */
                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
                                        onClick={handleDelete}
                                        disabled={isLoading}
                                    >
                                        Excluir
                                    </Button>

                                    <Button
                                        type="submit"
                                        disabled={isLoading}
                                        className="bg-primary hover:bg-primary/90"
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

                    {/* Modal de Confirmação de Exclusão */}
                    {mode === 'edit' && service && (
                        <DeleteServiceModal
                            isOpen={isDeleteModalOpen}
                            onClose={() => setIsDeleteModalOpen(false)}
                            onSuccess={handleDeleteSuccess}
                            service={service}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
