'use client'
import { useForm } from 'react-hook-form'
import {
    FormControl,
    FormField,
    FormItem,
    FormMessage,
    Form,
    FormLabel,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { MaskedInput } from '@/components/ui/masked-input'
import { Button } from '@/components/ui/button'
import { PasswordInput } from '@/components/password-input'
import { useState, useEffect } from 'react'
import { LuPencil, LuX, LuLoader } from 'react-icons/lu'
import Image from 'next/image'
import { ImageUpload } from '@/components/imageUpload'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { z } from 'zod'
import { getEditInputsData } from './editInputsData'
import { useUserData, UserData } from '@/hooks/use-user-data'
import { convertUserDataToFormData, getUserDisplayInfo } from '@/lib/user-data-utils'
import { getChangedFields } from '@/lib/form-data-mapper'

import { editNurseValidation, defaultNurseEditValues } from '@/validations/editNurseValidations'
import {
    editPatientValidation,
    defaultPatientEditValues,
} from '@/validations/editPatientValidations'
import { api } from '@/lib/axios'
import { SelecionarHorarios } from '../selecionarHorarios'

type FormEdicaoProps = {
    TipoEdicao: 'Enfermeira' | 'Paciente'
}

export function FormEdicao({ TipoEdicao }: FormEdicaoProps) {
    const router = useRouter()
    const [profileImage, setProfileImage] = useState('/GestarMaisLogo.png')
    const [isUpdating, setIsUpdating] = useState(false)
    const [originalData, setOriginalData] = useState<UserData | null>(null)
    const { userData, loading, error } = useUserData()
    const [displayName, setDisplayName] = useState('')

    const config =
        TipoEdicao === 'Enfermeira'
            ? {
                  validation: editNurseValidation,
                  defaultValues: defaultNurseEditValues,
              }
            : {
                  validation: editPatientValidation,
                  defaultValues: defaultPatientEditValues,
              }

    const userDisplayInfo = getUserDisplayInfo(userData, TipoEdicao)

    const form = useForm<z.infer<typeof config.validation>>({
        defaultValues: config.defaultValues,
        mode: 'onChange',
    })

    const getMask = (fieldName: string): string | null => {
        if (fieldName === 'CPF') return '000.000.000-00'
        if (fieldName === 'telefone') return '(00) 00000-0000'
        if (fieldName === 'CEP') return '00000-000'
        return null
    }

    const cleanValue = (value: string): string => {
        return value.replace(/\D/g, '')
    }

    useEffect(() => {
        if (userData) {
            const formData = convertUserDataToFormData(userData, TipoEdicao)
            form.reset(formData)

            setOriginalData(userData)
            setDisplayName(userData.name || '')

            if (userData.imageUrl) {
                setProfileImage(userData.imageUrl)
            }
        }
    }, [userData, TipoEdicao, form])

    if (loading) {
        return (
            <div className="bg-muted min-h-screen p-4">
                <div className="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-lg md:px-10">
                    <div className="flex items-center justify-center py-12">
                        <LuLoader className="text-primary-dark h-8 w-8 animate-spin" />
                        <span className="text-muted-foreground ml-2">
                            Carregando dados do usuário...
                        </span>
                    </div>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="bg-muted min-h-screen p-4">
                <div className="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-lg md:px-10">
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <p className="text-destructive mb-2">
                                Erro ao carregar dados do usuário
                            </p>
                            <p className="text-muted-foreground text-sm">{error}</p>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    const handleFormSubmit = async (data: z.infer<typeof config.validation>) => {
        if (!userData || !originalData) {
            toast.error('Dados do usuário não encontrados')
            return
        }

        try {
            setIsUpdating(true)

            const dataToValidate = { ...data }
            if (!dataToValidate.senha || dataToValidate.senha.trim() === '') {
                delete dataToValidate.senha
            }

            const validatedData = config.validation.parse(dataToValidate)

            const imageInput = document.getElementById('imageUpload') as HTMLInputElement
            const hasImageChange = imageInput?.files?.[0]

            const changedFields = getChangedFields(originalData, dataToValidate, TipoEdicao)

            if (Object.keys(changedFields).length === 0 && !hasImageChange) {
                toast.info('Nenhuma alteração foi detectada')
                setIsUpdating(false)
                return
            }

            let updateData: Record<string, unknown> | FormData = changedFields
            let isMultipart = false

            if (hasImageChange) {
                const formData = new FormData()

                Object.keys(changedFields).forEach((key) => {
                    formData.append(key, changedFields[key])
                })

                if (imageInput.files?.[0]) {
                    formData.append('image', imageInput.files[0])
                }

                updateData = formData
                isMultipart = true
            }

            const response = await api.patch(`/users/${userData.id}`, updateData, {
                headers: {
                    'Content-Type': isMultipart ? 'multipart/form-data' : 'application/json',
                },
            })

            const totalChanges = Object.keys(changedFields).length + (hasImageChange ? 1 : 0)

            toast.success('Dados atualizados com sucesso!', {
                description: `${totalChanges} campo(s) atualizado(s)`,
                style: {
                    background: '#dcfce7',
                    border: '1px solid #86efac',
                    color: '#166534',
                },
            })

            setOriginalData(response.data)

            if (response.data.name) {
                setDisplayName(response.data.name)
            }

            if (imageInput) {
                imageInput.value = ''
            }

            if (response.data.imageUrl) {
                setProfileImage(response.data.imageUrl)
            }
        } catch (error: unknown) {
            if (error instanceof z.ZodError) {
                error.issues.forEach((issue) => {
                    if (issue.path.length > 0) {
                        form.setError(issue.path[0] as keyof z.infer<typeof config.validation>, {
                            type: 'manual',
                            message: issue.message,
                        })
                    }
                })
                toast.error('Por favor, corrija os erros no formulário')
            } else {
                const err = error as {
                    response?: { data?: { message?: string } }
                    message?: string
                }
                const message =
                    err?.response?.data?.message || err?.message || 'Erro ao atualizar dados'
                toast.error(message)
            }
        } finally {
            setIsUpdating(false)
        }
    }

    const handleDelete = async () => {
        try {
            const meResponse = await api.get('/auth/me')
            const userId = meResponse?.data?.sub

            if (!userId) {
                toast.error('ID do usuário não encontrado.')
                return
            }

            await api.delete(`/users/${userId}`)

            toast.success('Perfil excluído com sucesso!', {
                description: `${userDisplayInfo.nome} - ${userDisplayInfo.subtitulo}`,
                style: {
                    background: '#dcfce7',
                    border: '1px solid #86efac',
                    color: '#166534',
                },
            })

            router.push('/')
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } }; message?: string }
            const message =
                error?.response?.data?.message || error?.message || 'Erro ao excluir perfil.'
            toast.error(message)
        }
    }

    const handleCancel = () => {}

    const inputsData = getEditInputsData(TipoEdicao)

    return (
        <div className="bg-muted min-h-screen p-4">
            <div className="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-lg md:px-10">
                {/* Header com botão de cancelar */}
                <div className="mb-6 flex justify-end">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancel}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <LuX className="h-10 w-10" />
                    </Button>
                </div>

                {/* Seção de foto e informações básicas*/}
                <div className="-mt-12 mb-6 flex flex-col items-center gap-6 md:flex-row md:items-start">
                    <ImageUpload
                        onChange={(file) => {
                            if (file) {
                                const reader = new FileReader()
                                reader.onload = (e) => {
                                    setProfileImage(e.target?.result as string)
                                }
                                reader.readAsDataURL(file)
                            }
                        }}
                        defaultImage={
                            profileImage !== '/GestarMaisLogo.png' ? profileImage : undefined
                        }
                        backgroundColor="bg-primary-light"
                        fallbackContent={
                            <span className="text-primary-dark text-2xl font-bold">
                                {userDisplayInfo.iniciais}
                            </span>
                        }
                        className="mb-0"
                    />
                    <div className="text-center md:my-8 md:text-left">
                        <h1 className="text-foreground text-2xl font-bold">
                            {displayName || userDisplayInfo.nome}
                        </h1>
                        <p className="text-muted-foreground">{userDisplayInfo.subtitulo}</p>
                    </div>

                    <SelecionarHorarios />
                </div>

                {/* Formulário */}
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            {inputsData.map((input) => {
                                if (input.readonly && input.name === 'coren') {
                                    return (
                                        <div key={input.name}>
                                            <label className="text-foreground mb-1 block text-sm font-medium">
                                                {input.label}
                                            </label>
                                            <Input
                                                type="text"
                                                value={userData?.coren || 'Não informado'}
                                                readOnly
                                                className="bg-muted w-full cursor-not-allowed py-3"
                                            />
                                        </div>
                                    )
                                }

                                if (input.type === 'password') {
                                    return (
                                        <FormField
                                            key={input.name}
                                            control={form.control}
                                            name={
                                                input.name as keyof z.infer<
                                                    typeof config.validation
                                                >
                                            }
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-foreground -mb-1.5 text-sm font-medium">
                                                        {input.label}
                                                    </FormLabel>
                                                    <FormControl>
                                                        <PasswordInput
                                                            placeholder="Digite uma nova senha"
                                                            className="w-full py-3"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <FormMessage className="text-xs" />
                                                </FormItem>
                                            )}
                                        />
                                    )
                                }

                                return (
                                    <FormField
                                        key={input.name}
                                        control={form.control}
                                        name={input.name as keyof z.infer<typeof config.validation>}
                                        render={({ field }) => {
                                            const mask = getMask(input.name)

                                            return (
                                                <FormItem>
                                                    <FormLabel className="text-foreground -mb-1.5 text-sm font-medium">
                                                        {input.label}
                                                    </FormLabel>
                                                    <FormControl>
                                                        {mask ? (
                                                            <MaskedInput
                                                                mask={mask}
                                                                type={input.type}
                                                                placeholder={input.placeholder}
                                                                className="w-full py-3"
                                                                {...field}
                                                                onChange={(e) => {
                                                                    const cleanedValue = cleanValue(
                                                                        e.target.value
                                                                    )
                                                                    field.onChange(cleanedValue)
                                                                }}
                                                            />
                                                        ) : (
                                                            <Input
                                                                type={input.type}
                                                                placeholder={input.placeholder}
                                                                className="w-full py-3"
                                                                {...field}
                                                            />
                                                        )}
                                                    </FormControl>
                                                    <FormMessage className="text-xs" />
                                                </FormItem>
                                            )
                                        }}
                                    />
                                )
                            })}
                        </div>

                        {/* Botões de ação */}
                        <div className="flex flex-col gap-4 pt-1 md:flex-row-reverse">
                            <Button
                                type="submit"
                                className="w-max-[200px] bg-primary hover:bg-hover flex-2 cursor-pointer py-3 duration-200 ease-in-out"
                            >
                                {isUpdating ? 'Atualizando...' : 'Atualizar'}
                            </Button>
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        className="border-destructive text-destructive flex-1 cursor-pointer border-2 bg-white py-3 hover:border-red-400 hover:bg-red-400 hover:text-white"
                                    >
                                        Excluir Perfil
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Esta ação não pode ser desfeita. Isso excluirá
                                            permanentemente seu perfil e removerá seus dados de
                                            nossos servidores.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel className="hover:bg-muted cursor-pointer bg-white">
                                            Cancelar
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={handleDelete}
                                            className="bg-destructive hover:bg-destructive/90 cursor-pointer text-white"
                                        >
                                            Excluir
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>
                    </form>
                </Form>
            </div>
        </div>
    )
}
