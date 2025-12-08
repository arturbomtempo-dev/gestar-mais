'use client';

import { useRating } from '@/hooks/use-rating';
import { RatingCard } from '../RatingCard';
import { UserData } from '@/hooks/use-user-data';
import { useState } from 'react';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';

type NurseProfileProps = {
    nurse: UserData;
};

export function RatingGrid({ nurse }: NurseProfileProps) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const { data: ratings = [], isLoading: loadingRatings, error } = useRating(nurse.id);

    console.log('Ratings data:', ratings);
    console.log('Loading:', loadingRatings);
    console.log('Error:', error);

    const totalPages = Math.ceil(ratings.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentRatings = ratings.slice(startIndex, endIndex);

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    if (loadingRatings) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12 pb-4">
            <h3 className="text-2xl font-bold mb-4">Avaliações</h3>

            {ratings.length === 0 ? (
                <div className="text-center py-12">
                    <p className="text-gray-500">
                        Nenhuma avaliação encontrada para esta enfermeira.
                    </p>
                </div>
            ) : (
                <>
                    <div className="min-h-[325px]">
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {currentRatings.map((rating) => (
                                <RatingCard key={rating.id} rating={rating} />
                            ))}
                        </div>
                    </div>

                    {totalPages > 1 && (
                        <div className="mt-6">
                            <Pagination>
                                <PaginationContent>
                                    <PaginationItem>
                                        <PaginationPrevious
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                if (currentPage > 1)
                                                    handlePageChange(currentPage - 1);
                                            }}
                                            className={
                                                currentPage === 1
                                                    ? 'pointer-events-none opacity-50'
                                                    : 'cursor-pointer'
                                            }
                                        />
                                    </PaginationItem>

                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                                        (page) => {
                                            // Mostra primeira página, última página, página atual e páginas adjacentes
                                            if (
                                                page === 1 ||
                                                page === totalPages ||
                                                (page >= currentPage - 1 && page <= currentPage + 1)
                                            ) {
                                                return (
                                                    <PaginationItem key={page}>
                                                        <PaginationLink
                                                            href="#"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                handlePageChange(page);
                                                            }}
                                                            isActive={currentPage === page}
                                                            className={`cursor-pointer ${
                                                                currentPage === page
                                                                    ? 'bg-primary text-white hover:bg-primary hover:text-white'
                                                                    : ''
                                                            }`}
                                                        >
                                                            {page}
                                                        </PaginationLink>
                                                    </PaginationItem>
                                                );
                                            } else if (
                                                page === currentPage - 2 ||
                                                page === currentPage + 2
                                            ) {
                                                return (
                                                    <PaginationItem key={page}>
                                                        <PaginationEllipsis />
                                                    </PaginationItem>
                                                );
                                            }
                                            return null;
                                        }
                                    )}

                                    <PaginationItem>
                                        <PaginationNext
                                            href="#"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                if (currentPage < totalPages)
                                                    handlePageChange(currentPage + 1);
                                            }}
                                            className={
                                                currentPage === totalPages
                                                    ? 'pointer-events-none opacity-50'
                                                    : 'cursor-pointer'
                                            }
                                        />
                                    </PaginationItem>
                                </PaginationContent>
                            </Pagination>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
