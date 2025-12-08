'use client';

import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/calendar_components/ui/dropdown-menu';
import { ChevronDownIcon } from 'lucide-react';

interface YearSelectorProps {
    selectedYear: number;
    onYearChange: (year: number) => void;
}

export function YearSelector({ selectedYear, onYearChange }: YearSelectorProps) {
    const currentYear = new Date().getFullYear();
    const startYear = 2024;
    const years = Array.from({ length: currentYear - startYear + 1 }, (_, i) => startYear + i);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors min-w-[120px] justify-between">
                <span className="text-gray-700 font-medium">{selectedYear}</span>
                <ChevronDownIcon className="h-4 w-4 text-gray-500" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[120px]">
                {years.map((year) => (
                    <DropdownMenuCheckboxItem
                        key={year}
                        checked={selectedYear === year}
                        onCheckedChange={() => onYearChange(year)}
                        className="cursor-pointer"
                    >
                        {year}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
