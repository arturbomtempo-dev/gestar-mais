import { Rating } from '@/hooks/use-rating';

function getAverageRating(ratings: Rating[]): number {
    if (!ratings || ratings.length === 0) return 0;
    const sum = ratings.reduce((acc, rating) => acc + rating.score, 0);
    return sum / ratings.length;
}
function getRatingPercentage(average: number): number {
    return Math.round((average * 100) / 5);
}

export function getRatingStats(ratings: Rating[]): { average: number; percentage: number } {
    const average = getAverageRating(ratings);
    const percentage = getRatingPercentage(average);
    return { average, percentage };
}
