'use client';

import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/calendar_components/ui/dropdown-menu';
import { MONTHS } from '@/interfaces/monthly-report/monthly-report.types';
import { ChevronDownIcon } from 'lucide-react';

interface MonthSelectorProps {
    selectedMonth: number;
    selectedYear: number;
    onMonthChange: (month: number) => void;
}

export function MonthSelector({ selectedMonth, selectedYear, onMonthChange }: MonthSelectorProps) {
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const isMonthDisabled = (monthIndex: number) => {
        if (selectedYear < currentYear) return false;
        if (selectedYear === currentYear) {
            return monthIndex + 1 > currentMonth;
        }
        return true;
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors min-w-[160px] justify-between">
                <span className="text-gray-700 font-medium">{MONTHS[selectedMonth - 1]}</span>
                <ChevronDownIcon className="h-4 w-4 text-gray-500" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[160px] max-h-[300px] overflow-y-auto">
                {MONTHS.map((month, index) => (
                    <DropdownMenuCheckboxItem
                        key={index}
                        checked={selectedMonth === index + 1}
                        onCheckedChange={() => onMonthChange(index + 1)}
                        disabled={isMonthDisabled(index)}
                        className="cursor-pointer"
                    >
                        {month}
                    </DropdownMenuCheckboxItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
