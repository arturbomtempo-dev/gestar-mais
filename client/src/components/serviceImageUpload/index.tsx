'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { Camera, Upload } from 'lucide-react'

interface ServiceImageUploadProps {
    imageUrl?: string
    onChange?: (file: File | null) => void
    className?: string
}

export default function ServiceImageUpload({
    imageUrl,
    onChange,
    className = '',
}: ServiceImageUploadProps) {
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            onChange?.(file)
        }
    }

    const handleUploadClick = () => {
        fileInputRef.current?.click()
    }

    return (
        <div className={`relative w-full ${className}`}>
            {/* Área da imagem */}
            <div className="relative h-48 w-full overflow-hidden rounded-lg border-2 border-dashed border-purple-300 bg-gradient-to-br from-purple-100 to-purple-200">
                {imageUrl ? (
                    <Image src={imageUrl} alt="Imagem do serviço" fill className="object-cover" />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center text-purple-600">
                            <Camera className="mx-auto mb-2 h-12 w-12 opacity-50" />
                            <p className="text-sm font-medium opacity-70">Adicionar foto</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Botão de upload no canto inferior direito */}
            <button
                type="button"
                onClick={handleUploadClick}
                className="bg-primary hover:bg-primary/90 absolute right-4 bottom-4 z-10 rounded-full border-2 border-white p-3 text-white shadow-lg transition-colors"
            >
                <Upload className="h-5 w-5" />
            </button>

            {/* Input oculto */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
            />
        </div>
    )
}
