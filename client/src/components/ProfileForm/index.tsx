'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUserData } from '@/hooks/use-user-data';
import { convertUserDataToFormData, getUserDisplayInfo } from '@/lib/user-data-utils';
import { useNavigation } from '@/hooks/use-navigation';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { LuLoader } from 'react-icons/lu';
import { getEditInputsData } from '../formEdicao/editInputsData';
import { SelecionarHorarios } from '../selecionarHorarios';
import { Pencil } from 'lucide-react';

type ProfileFormProps = {
    TipoPerfil: 'Enfermeira' | 'Paciente';
};

function formatCPF(value?: string) {
    if (!value) return '';
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 11) return value;
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

function formatPhone(value?: string) {
    if (!value) return '';
    const digits = value.replace(/\D/g, '');

    if (digits.length === 11) {
        return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    if (digits.length === 10) {
        return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    return value;
}

function formatCEP(value?: string) {
    if (!value) return '';
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 8) return value;
    return digits.replace(/(\d{5})(\d{3})/, '$1-$2');
}

export function ProfileForm({ TipoPerfil }: ProfileFormProps) {
    const router = useRouter();
    const { userData, loading, error } = useUserData();
    const { startNavigation } = useNavigation();
    const [profileImage, setProfileImage] = useState<string>('/GestarMaisLogo.png');
    const [displayName, setDisplayName] = useState<string>('');

    const inputsData = getEditInputsData(TipoPerfil);
    const userDisplayInfo = getUserDisplayInfo(userData, TipoPerfil);
    const formData = userData ? convertUserDataToFormData(userData, TipoPerfil) : {};

    useEffect(() => {
        if (userData) {
            setDisplayName(userData.name || '');
            if (userData.imageUrl) setProfileImage(userData.imageUrl);
        }
    }, [userData]);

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

    return (
        <div className="bg-muted min-h-screen p-4">
            <div className="mx-auto max-w-4xl rounded-lg bg-white p-6 shadow-lg md:px-10 my-20 md:my-10">
                <div className="mb-6 flex flex-col items-center gap-6 lg:flex-row lg:items-start">
                    <div className="relative mb-0 h-24 w-24 overflow-hidden rounded-full bg-primary-light lg:h-28 lg:w-28">
                        {profileImage && profileImage !== '/GestarMaisLogo.png' ? (
                            <Image
                                src={profileImage}
                                alt="Foto de perfil"
                                width={112}
                                height={112}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center text-primary-dark text-2xl font-bold">
                                {userDisplayInfo.iniciais}
                            </div>
                        )}
                    </div>

                    <div className={`text-center ${!userData?.bio ? 'lg:my-8' : ''} lg:text-left`}>
                        <h1 className="text-foreground text-2xl font-bold">
                            {displayName || userDisplayInfo.nome}
                        </h1>
                        <p className="text-muted-foreground mt-1 max-w-xs sm:max-w-md md:max-w-xl px-4 sm:px-0 lg:max-w-md break-words md:mx-0">
                            {userData?.bio ? userData.bio : userDisplayInfo.subtitulo}
                        </p>
                    </div>

                    <div className="flex flex-row gap-4  lg:flex-col lg:ml-auto lg:mt-2">
                        <Button
                            type="button"
                            onClick={() => {
                                startNavigation();
                                router.push(
                                    TipoPerfil === 'Enfermeira'
                                        ? '/editar-dados-enfermeira'
                                        : '/editar-dados-paciente'
                                );
                            }}
                            className="w-max-[200px] bg-primary hover:bg-hover flex-2 cursor-pointer duration-200 ease-in-out order-2 lg:order-1"
                        >
                            Editar Perfil
                            <Pencil className="hidden sm:inline-block h-5 w-5 ml-2" />
                        </Button>

                        <div className="order-1 lg:order-2">
                            <SelecionarHorarios viewMode={false} />
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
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
                                            value={
                                                ((formData as Record<string, unknown>)
                                                    .coren as string) || 'Não informado'
                                            }
                                            readOnly
                                            className="bg-muted w-full cursor-not-allowed py-3"
                                        />
                                    </div>
                                );
                            }

                            if (input.type === 'password') return null;

                            const rawValue =
                                (formData as Record<string, unknown>)[input.name] ?? '';
                            const stringValue =
                                typeof rawValue === 'string' ? rawValue : String(rawValue);
                            let value = stringValue;

                            if (input.name === 'CPF') {
                                value = formatCPF(stringValue);
                            } else if (input.name === 'telefone') {
                                value = formatPhone(stringValue);
                            } else if (input.name === 'CEP') {
                                value = formatCEP(stringValue);
                            }

                            return (
                                <div key={input.name}>
                                    <label className="text-foreground mb-1 block text-sm font-medium">
                                        {input.label}
                                    </label>
                                    <Input
                                        type={input.type}
                                        placeholder={input.placeholder}
                                        value={value}
                                        readOnly
                                        className="w-full py-3 bg-muted cursor-not-allowed"
                                    />
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
