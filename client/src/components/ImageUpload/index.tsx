'use client';
import { useState } from 'react';
import Image from 'next/image';
import { LuPencil, LuCamera } from 'react-icons/lu';

type ImageUploadProps = {
    onChange?: (file: File | null) => void;
    defaultImage?: string;
    className?: string;
    fallbackContent?: React.ReactNode;
    backgroundColor?: string;
};

export function ImageUpload({
    onChange,
    defaultImage,
    className = '',
    fallbackContent,
    backgroundColor = 'bg-muted',
}: ImageUploadProps) {
    const [profileImage, setProfileImage] = useState<string | null>(defaultImage || null);

    const [previousDefaultImage, setPreviousDefaultImage] = useState(defaultImage);
    if (previousDefaultImage !== defaultImage) {
        setPreviousDefaultImage(defaultImage);
        setProfileImage(defaultImage || null);
    }

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                setProfileImage(result);
            };
            reader.readAsDataURL(file);
            onChange?.(file);
        }
    };

    return (
        <div className={`flex flex-col items-center ${className}`}>
            <div className="relative mb-4">
                <div
                    className={`flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white ${backgroundColor} shadow-lg`}
                >
                    {profileImage ? (
                        <Image
                            src={profileImage}
                            alt="Foto de perfil"
                            width={128}
                            height={128}
                            className="h-full w-full object-cover"
                        />
                    ) : fallbackContent ? (
                        fallbackContent
                    ) : (
                        <LuCamera className="text-muted-foreground h-8 w-8" />
                    )}
                </div>
                <label
                    htmlFor="imageUpload"
                    className="bg-primary hover:bg-hover absolute right-0 bottom-0 cursor-pointer rounded-full border-2 border-white p-2 text-white shadow-lg transition-colors"
                >
                    <LuPencil className="h-4 w-4" />
                </label>
                <input
                    id="imageUpload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                />
            </div>
            <p className="text-text-strong text-sm font-medium">
                {profileImage ? 'Alterar foto' : 'Adicionar foto'}
            </p>
        </div>
    );
}
