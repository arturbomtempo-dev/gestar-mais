import React from 'react';
import { IMaskInput } from 'react-imask';
import { cn } from '@/lib/utils';

interface MaskedInputProps {
    mask: string;
    value?: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
    placeholder?: string;
    className?: string;
    name?: string;
    type?: string;
}

export const MaskedInput = React.forwardRef<HTMLInputElement, MaskedInputProps>(
    ({ mask, className, onChange, ...props }, ref) => {
        return (
            <IMaskInput
                mask={mask}
                {...props}
                inputRef={ref}
                className={cn(
                    'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
                    'focus:border-primary focus:ring-primary/50 focus:ring-2',
                    'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
                    'w-full bg-white py-5 font-semibold',
                    className
                )}
                onAccept={(value) => {
                    // Criar um evento sintético para compatibilidade
                    if (onChange) {
                        const syntheticEvent = {
                            target: { value, name: props.name || '' },
                            currentTarget: { value, name: props.name || '' },
                        } as React.ChangeEvent<HTMLInputElement>;
                        onChange(syntheticEvent);
                    }
                }}
            />
        );
    }
);

MaskedInput.displayName = 'MaskedInput';
