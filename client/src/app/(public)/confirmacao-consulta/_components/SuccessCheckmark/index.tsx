import React from 'react';
import './styles.css';

interface SuccessCheckmarkProps {
    size?: 'sm' | 'md' | 'lg';
}

export function SuccessCheckmark({ size = 'md' }: SuccessCheckmarkProps) {
    const sizeClasses = {
        sm: 'w-16 h-16',
        md: 'w-24 h-24 lg:w-32 lg:h-32',
        lg: 'w-32 h-32 lg:w-40 lg:h-40',
    };

    return (
        <div className={`relative ${sizeClasses[size]}`}>
            <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                <circle className="checkmark__circle" cx="26" cy="26" r="25" fill="none" />
                <path className="checkmark__check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
        </div>
    );
}
