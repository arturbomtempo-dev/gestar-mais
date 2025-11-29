import EducationalContentRegistrationModal from '@/app/(public)/conteudos-educacionais/_components/createEducationalContentModal';
import DeleteModal from '@/components/deleteModal';
import { useAuth } from '@/hooks/use-auth';
import { useSmartNavigation } from '@/hooks/use-navigation';
import { getUserInitials } from '@/utils/getUserInitials';
import { truncateText } from '@/utils/truncateText';
import Image from 'next/image';
import Link from 'next/link';

interface EducationContentCardProps {
    id: string;
    contentImage: string;
    title: string;
    description: string;
    nurseImage: string;
    nurseName: string;
    userId: string;
    date?: string;
    onEdit?: (id: string) => void;
    onEditSuccess?: () => void;
    onDeleteSuccess?: () => void;
}

export function EducationContentCard({
    id,
    contentImage,
    title,
    description,
    nurseImage,
    nurseName,
    userId,
    date,
    onEdit,
    onEditSuccess,
    onDeleteSuccess,
}: EducationContentCardProps) {
    const { handleNavigation } = useSmartNavigation();
    const { user } = useAuth();
    const canEditOrDelete = !!(
        user &&
        (user.role === 'ADMIN' || (user.role === 'NURSE' && user.sub === userId))
    );

    const isProbablyImageUrl = (src?: string) => {
        if (!src) return false;
        const s = src.trim();
        if (s.startsWith('/') || s.startsWith('http://') || s.startsWith('https://')) return true;
        if (/[.](png|jpe?g|webp|gif|svg|bmp|avif)(\?|$)/i.test(s)) return true;
        return false;
    };

    const hasNurseImage = isProbablyImageUrl(nurseImage);
    return (
        <div className="relative w-full group">
            {/* Área clicável do Link */}
            <Link
                href={`/detalhes-conteudo/${id}`}
                className="block w-full"
                onClick={(e) => handleNavigation(e, `/detalhes-conteudo/${id}`)}
            >
                <div
                    className="cursor-pointer overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-300 ease-in-out hover:scale-101 hover:shadow-2xl active:scale-95 h-80 p-2.5 w-full"
                    role="button"
                    tabIndex={0}
                    data-id={id}
                >
                    <div className="relative w-full overflow-hidden rounded-lg">
                        <div className="h-40 w-full relative">
                            <Image
                                src={contentImage}
                                alt={`Imagem da postagem ${title}`}
                                fill
                                className="object-cover"
                            />
                        </div>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold">{truncateText(title, 35)}</h3>
                    <p className="mt-2 mb-5 text-sm font-normal text-[#6C5D72]">
                        {truncateText(description, 45)}
                    </p>
                    <div className="mb-2 flex items-center justify-between">
                        {!canEditOrDelete && (
                            <>
                                <div className="flex items-center">
                                    <div className="mr-2 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border relative bg-white">
                                        {hasNurseImage ? (
                                            <Image
                                                src={nurseImage}
                                                alt="Imagem"
                                                width={32}
                                                height={32}
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-8 w-8 items-center justify-center bg-primary-light text-primary-dark">
                                                <span className="text-xs font-semibold">
                                                    {getUserInitials(nurseName)}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-sm font-semibold text-[#6C5D72]">
                                        {nurseName}
                                    </span>
                                </div>
                                <span className="text-xs text-[#B0A2B4]">{date || '—'}</span>
                            </>
                        )}
                    </div>
                </div>
            </Link>

            {/* Botões de ação fora do Link */}
            {canEditOrDelete && (
                <div className="absolute transition-all duration-200 ease-in-out bottom-5 left-5 group-active:scale-95 group-hover:scale-110 flex items-center space-x-1 backdrop-blur-sm rounded-lg p-1">
                    <EducationalContentRegistrationModal
                        mode="edit"
                        contentId={id}
                        onSuccess={onEditSuccess}
                    />
                    <DeleteModal
                        type="educationalContent"
                        triggerVariant="icon"
                        triggerClassName="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                        onSuccess={onDeleteSuccess}
                        item={{
                            id: id,
                            name: title,
                        }}
                    />
                </div>
            )}
        </div>
    );
}
