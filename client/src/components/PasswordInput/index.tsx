import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LuEye, LuEyeOff } from 'react-icons/lu';

interface PasswordInputProps {
    placeholder?: string;
    className?: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    name?: string;
    readOnly?: boolean;
}

export function PasswordInput({
    placeholder = 'Digite a senha',
    className = 'w-full py-3',
    readOnly = false,
    ...props
}: PasswordInputProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative">
            <Input
                type={showPassword ? 'text' : 'password'}
                placeholder={placeholder}
                className={`${className} `}
                readOnly={readOnly}
                {...props}
            />
            <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
            >
                {showPassword ? (
                    <LuEyeOff className="text-muted-foreground h-4 w-4" />
                ) : (
                    <LuEye className="text-muted-foreground h-4 w-4" />
                )}
            </Button>
        </div>
    );
}
