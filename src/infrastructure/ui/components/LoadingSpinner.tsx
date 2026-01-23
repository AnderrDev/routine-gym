interface LoadingSpinnerProps {
    message?: string;
    size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner = ({ message = 'Cargando...', size = 'md' }: LoadingSpinnerProps) => {
    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-12 h-12',
        lg: 'w-16 h-16'
    };

    const textSizeClasses = {
        sm: 'text-[9px]',
        md: 'text-[10px]',
        lg: 'text-xs'
    };

    return (
        <div className="flex flex-col items-center justify-center py-20">
            <div className={`${sizeClasses[size]} border-4 border-gym-accent border-t-transparent rounded-full animate-spin mb-4`} />
            <p className={`text-gym-text-secondary font-bold uppercase tracking-widest ${textSizeClasses[size]}`}>
                {message}
            </p>
        </div>
    );
};
