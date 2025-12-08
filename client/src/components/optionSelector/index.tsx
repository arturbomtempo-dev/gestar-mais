'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

interface Option {
    id: string;
    title: string;
}

interface OptionSelectorProps {
    label: string;
    options: Option[];
    selectedOptions?: Option[];
    onSelect: (option: Option) => void;
    placeholder?: string;
    multiple?: boolean;
}

export default function OptionSelector({
    options,
    selectedOptions = [],
    onSelect,
    placeholder = 'Selecione...',
    multiple = false,
}: OptionSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Filtrar opções disponíveis (remover as já selecionadas se for múltipla seleção)
    const availableOptions = multiple
        ? options.filter((option) => !selectedOptions.some((selected) => selected.id === option.id))
        : options;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (option: Option) => {
        onSelect(option);
        if (!multiple) {
            setIsOpen(false);
        }
    };

    const displayValue = () => {
        if (!multiple && selectedOptions.length > 0) {
            return selectedOptions[0].title;
        }
        return placeholder;
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="focus:border-primary focus:ring-primary flex w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-left hover:border-gray-400 focus:ring-1 focus:outline-none"
            >
                <span className={selectedOptions.length === 0 ? 'text-gray-500' : 'text-gray-900'}>
                    {displayValue()}
                </span>
                <ChevronDown
                    className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
            </button>

            {isOpen && (
                <div className="absolute top-full right-0 left-0 z-50 mt-1 max-h-60 overflow-auto rounded-md border border-gray-300 bg-white shadow-lg">
                    {availableOptions.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                            {multiple
                                ? 'Todas as opções foram selecionadas'
                                : 'Nenhuma opção disponível'}
                        </div>
                    ) : (
                        availableOptions.map((option) => (
                            <button
                                key={option.id}
                                type="button"
                                onClick={() => handleSelect(option)}
                                className="hover:bg-primary/10 w-full border-b border-gray-100 px-3 py-2 text-left text-sm text-gray-900 last:border-b-0"
                            >
                                {option.title}
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
