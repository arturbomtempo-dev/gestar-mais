import React from 'react';
import { Star } from 'lucide-react';

type StarsProps = {
    score: number;
    max?: number;
    size?: number;
    className?: string;
};

export default function RatingStars({ score, max = 5, size = 16, className = '' }: StarsProps) {
    const stars = Array.from({ length: max }, (_, index) => {
        const filled = index < Math.round(score);
        const cls = filled
            ? `fill-yellow-400 text-yellow-400 ${className}`
            : `text-gray-300 ${className}`;
        return <Star key={index} size={size} className={cls} />;
    });

    return <>{stars}</>;
}
