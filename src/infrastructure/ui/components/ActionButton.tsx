import React from 'react';
import { twMerge } from 'tailwind-merge';
import { Loader2 } from 'lucide-react';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isLoading?: boolean;
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    fullWidth?: boolean;
    icon?: React.ElementType;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
    children,
    isLoading,
    variant = 'primary',
    fullWidth = true,
    icon: Icon,
    className,
    disabled,
    ...props
}) => {
    const variants = {
        primary: "bg-gym-accent hover:bg-gym-accent-secondary text-white shadow-lg shadow-gym-accent/20 border-transparent",
        secondary: "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700",
        danger: "bg-red-500/10 hover:bg-red-500/20 text-red-500 border-red-500/20",
        ghost: "bg-transparent hover:bg-white/5 text-gym-text-secondary border-transparent"
    };

    return (
        <button
            disabled={disabled || isLoading}
            className={twMerge(
                "h-14 rounded-xl font-bold uppercase tracking-wide text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 border",
                variants[variant],
                fullWidth ? "w-full" : "w-auto px-6",
                (disabled || isLoading) && "opacity-50 cursor-not-allowed",
                className
            )}
            {...props}
        >
            {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
            {!isLoading && Icon && <Icon className="w-5 h-5" />}
            {children}
        </button>
    );
};
