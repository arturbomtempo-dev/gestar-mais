import { Plus } from 'lucide-react'
import CreateCategoryButton from '@/components/createCategoryButton'
import CategoryGrid from '@/components/categoryGrid'

export default function CategoriasPage() {
    return (
        <div className="min-h-screen bg-gray-50 pt-16 pl-0 md:pt-0 md:pl-16">
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                                    Categorias
                                </h1>
                                <p className="mt-1 text-gray-600">
                                    Cadastre e gerencie as categorias de serviços disponíveis
                                </p>
                            </div>
                            <CreateCategoryButton />
                        </div>
                    </div>

                    {/* Grid de Categorias */}
                    <CategoryGrid />
                </div>
            </div>
        </div>
    )
}
