'use client';

import { X } from 'lucide-react';

interface CategoryTagProps {
    title: string;
    onRemove: () => void;
}

export default function CategoryTag({ title, onRemove }: CategoryTagProps) {
    return (
        <div className="bg-primary/10 text-primary inline-flex items-center gap-1 rounded-full px-2 py-1 text-sm">
            <span>{title}</span>
            <button
                type="button"
                onClick={onRemove}
                className="hover:bg-primary/20 rounded-full p-0.5 transition-colors"
            >
                <X className="h-3 w-3" />
            </button>
        </div>
    );
}
