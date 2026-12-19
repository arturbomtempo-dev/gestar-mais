'use client';
import type { UserType } from '@/types/user-type';
import { DeactivateNurseModal } from '@/components/DeactivateNurseModal';
import { DeleteModal } from '@/components/DeleteModal';
import { ImageUpload } from '@/components/ImageUpload';
import { PasswordInput } from '@/components/PasswordInput';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { MaskedInput } from '@/components/ui/masked-input';
import { useProfile } from '@/contexts/ProfileContext';
import { useNavigation } from '@/hooks/use-navigation';
import { UserData, useUserData } from '@/hooks/use-user-data';
import { getChangedFields } from '@/lib/form-data-mapper';
import { convertUserDataToFormData, getUserDisplayInfo } from '@/lib/user-data-utils';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { LuLoader } from 'react-icons/lu';
import { toast } from 'sonner';
import { z } from 'zod';
import { getEditInputsData } from './editInputsData';

import { api } from '@/lib/axios';
import { defaultNurseEditValues, editNurseValidation } from '@/validations/editNurseValidations';
import {
    defaultPatientEditValues,
    editPatientValidation,
} from '@/validations/editPatientValidations';
import { X } from 'lucide-react';
import { Textarea } from '../ui/textarea';

type EditUserFormProps = {
    userType: UserType;
};

export function EditUserForm({ userType }: EditUserFormProps) {
    const router = useRouter();
    const { startNavigation } = useNavigation();
    const [profileImage, setProfileImage] = useState('/GestarMaisLogo.png');
    const [isUpdating, setIsUpdating] = useState(false);

    const [originalData, setOriginalData] = useState<UserData | null>(null);
    const { data: userData, isLoading: loading, error } = useUserData();
    const { triggerProfileRefresh } = useProfile();
    const [displayName, setDisplayName] = useState('');

    const config =
        userType === 'NURSE'
            ? {
                  validation: editNurseValidation,
                  defaultValues: defaultNurseEditValues,
              }
            : {
                  validation: editPatientValidation,
                  defaultValues: defaultPatientEditValues,
              };

    const userDisplayInfo = getUserDisplayInfo(userData || null, userType);

    const form = useForm<z.infer<typeof config.validation>>({
        defaultValues: config.defaultValues,
        mode: 'onChange',
    });

    const getMask = (fieldName: string): string | null => {
        if (fieldName === 'cpf') return '000.000.000-00';
        if (fieldName === 'phone') return '(00) 00000-0000';
        if (fieldName === 'cep') return '00000-000';
        return null;
    };

    const cleanValue = (value: string): string => {
        return value.replace(/\D/g, '');
    };

    useEffect(() => {
        if (userData) {
            const formData = convertUserDataToFormData(userData, userType);
            form.reset(formData);

            setOriginalData(userData);
            setDisplayName(userData.name || '');

            if (userData.imageUrl) {
                setProfileImage(userData.imageUrl);
            }
        }
    }, [userData, userType, form]);

    if (loading) {
        return (
            <div className="bg-muted min-h-screen p-4">
                <div className="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-lg md:px-10 ">
                    <div className="flex items-center justify-center py-12">
                        <LuLoader className="text-primary-dark h-8 w-8 animate-spin" />
                        <span className="text-muted-foreground ml-2">
                            Carregando dados do usuário...
                        </span>
                    </div>
                </div>
            </div>
        );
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
        );
    }

    const handleFormSubmit = async (data: z.infer<typeof config.validation>) => {
        if (!userData || !originalData) {
            toast.error('Dados do usuário não encontrados');
            return;
        }

        try {
            setIsUpdating(true);

            const dataToValidate = { ...data };
            if (!dataToValidate.password || dataToValidate.password.trim() === '') {
                delete dataToValidate.password;
            }

            const imageInput = document.getElementById('imageUpload') as HTMLInputElement;
            const hasImageChange = imageInput?.files?.[0];

            const changedFields = getChangedFields(
                originalData as unknown as Record<string, unknown>,
                dataToValidate,
                userType
            );

            if (Object.keys(changedFields).length === 0 && !hasImageChange) {
                toast.info('Nenhuma alteração foi detectada');
                setIsUpdating(false);
                return;
            }

            let updateData: Record<string, unknown> | FormData = changedFields;
            let isMultipart = false;

            if (hasImageChange) {
                const formData = new FormData();

                Object.keys(changedFields).forEach((key) => {
                    formData.append(key, changedFields[key] as string | Blob);
                });

                if (imageInput.files?.[0]) {
                    formData.append('image', imageInput.files[0]);
                }

                updateData = formData;
                isMultipart = true;
            }

            const response = await api.patch(`/users/${userData.id}`, updateData, {
                headers: {
                    'Content-Type': isMultipart ? 'multipart/form-data' : 'application/json',
                },
            });

            const totalChanges = Object.keys(changedFields).length + (hasImageChange ? 1 : 0);

            toast.success('Dados atualizados com sucesso!', {
                description: `${totalChanges} campo(s) atualizado(s)`,
                style: {
                    background: '#dcfce7',
                    border: '1px solid #86efac',
                    color: '#166534',
                },
            });

            setOriginalData(response.data);

            if (response.data.name) {
                setDisplayName(response.data.name);
            }

            if (imageInput) {
                imageInput.value = '';
            }

            if (response.data.imageUrl) {
                setProfileImage(response.data.imageUrl);
            }

            triggerProfileRefresh();
        } catch (error: unknown) {
            if (error instanceof z.ZodError) {
                error.issues.forEach((issue) => {
                    if (issue.path.length > 0) {
                        form.setError(issue.path[0] as keyof z.infer<typeof config.validation>, {
                            type: 'manual',
                            message: issue.message,
                        });
                    }
                });
                toast.error('Por favor, corrija os erros no formulário');
            } else {
                const err = error as {
                    response?: { data?: { message?: string } };
                    message?: string;
                };
                const message =
                    err?.response?.data?.message || err?.message || 'Erro ao atualizar dados';
                toast.error(message);
            }
        } finally {
            setIsUpdating(false);
        }
    };

    const handleCancel = () => {
        startNavigation();
        const profileUrl = userType === 'NURSE' ? '/perfil-enfermeira' : '/perfil-paciente';
        router.push(profileUrl);
    };

    const inputsData = getEditInputsData(userType);

    return (
        <div className="bg-muted min-h-screen p-4">
            <div className="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-lg md:px-10 my-20 md:my-10">
                <div className="mb-6 flex justify-end">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancel}
                        className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                        <X />
                    </Button>
                </div>

                <div className="-mt-12 mb-6 flex flex-col items-center gap-6 md:flex-row md:items-start">
                    <ImageUpload
                        onChange={(file) => {
                            if (file) {
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                    setProfileImage(e.target?.result as string);
                                };
                                reader.readAsDataURL(file);
                            }
                        }}
                        defaultImage={
                            profileImage !== '/GestarMaisLogo.png' ? profileImage : undefined
                        }
                        backgroundColor="bg-primary-light"
                        fallbackContent={
                            <span className="text-primary-dark text-2xl font-bold">
                                {userDisplayInfo.initials}
                            </span>
                        }
                        className="mb-0"
                    />
                    <div className="text-center md:my-8 md:text-left">
                        <h1 className="text-foreground text-2xl font-bold">
                            {displayName || userDisplayInfo.name}
                        </h1>
                        <p className="text-muted-foreground">{userDisplayInfo.subtitle}</p>
                    </div>
                </div>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
                        {userType === 'NURSE' && (
                            <FormField
                                control={form.control}
                                name="bio"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Bio</FormLabel>
                                        <FormControl>
                                            <Textarea
                                                placeholder="Coloque uma Bio para seu perfil"
                                                className="resize-y min-h-[100px] max-h-96 overflow-auto"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}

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
                                    );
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
                                    );
                                }

                                return (
                                    <FormField
                                        key={input.name}
                                        control={form.control}
                                        name={input.name as keyof z.infer<typeof config.validation>}
                                        render={({ field }) => {
                                            const mask = getMask(input.name);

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
                                                                    );
                                                                    field.onChange(cleanedValue);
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
                                            );
                                        }}
                                    />
                                );
                            })}
                        </div>

                        <div className="flex flex-col gap-4 pt-1 md:flex-row-reverse">
                            <Button
                                type="submit"
                                className="w-max-[200px] bg-primary hover:bg-hover flex-2 cursor-pointer py-3 duration-200 ease-in-out"
                            >
                                {isUpdating ? 'Atualizando...' : 'Atualizar'}
                            </Button>
                            {userData?.role === 'NURSE' ? (
                                <DeactivateNurseModal triggerClassName="flex-1 py-3" />
                            ) : (
                                <DeleteModal
                                    type="profile"
                                    triggerVariant="button"
                                    triggerText="Excluir Perfil"
                                    triggerClassName="flex-1 py-3"
                                />
                            )}
                        </div>
                    </form>
                </Form>
            </div>
        </div>
    );
}
