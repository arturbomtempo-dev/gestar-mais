'use client';

interface SwitchActiveServiceProps {
    isActive: boolean;
    onToggle: (isActive: boolean) => void;
    disabled?: boolean;
}

export default function SwitchActiveService({
    isActive,
    onToggle,
    disabled = false,
}: SwitchActiveServiceProps) {
    const handleToggle = () => {
        if (!disabled) {
            onToggle(!isActive);
        }
    };

    return (
        <div className="flex items-center space-x-3">
            <button
                type="button"
                onClick={handleToggle}
                disabled={disabled}
                className={` group 
                    relative inline-flex items-center rounded-full
                    transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2
                    h-6 w-20 text-sm px-1
                    ${
                        isActive
                            ? 'bg-[#2fb20b52] focus:ring-green-500'
                            : 'bg-[#f8717194] focus:ring-red-500'
                    }
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:shadow-lg'}
                `}
                role="switch"
                aria-checked={isActive}
                aria-label={isActive ? 'Desativar serviço' : 'Ativar serviço'}
            >
                {/* Texto do estado */}
                <span
                    className={`
                        absolute font-semibold transition-opacity duration-200 z-10
                        ${isActive ? 'text-green-800 left-2 ml-2' : 'text-red-800 right-2'}
                    `}
                >
                    {isActive ? 'Ativo' : 'Inativo'}
                </span>

                {/* Botão deslizante */}
                <span
                    className={`
                        absolute top-1 inline-block rounded-full bg-white shadow-lg transform transition-transform duration-300 ease-in-out
                        h-4 w-4
                        ${isActive ? 'translate-x-14' : ' translate-x-0'}
                        ${disabled ? '' : 'hover:scale-105'}
                    `}
                />
            </button>
        </div>
    );
}
