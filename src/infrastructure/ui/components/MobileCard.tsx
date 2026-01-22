import React from 'react';
import { twMerge } from 'tailwind-merge';

interface MobileCardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export const MobileCard: React.FC<MobileCardProps> = ({ children, className, onClick }) => {
    return (
        <div
            onClick={onClick}
            className={twMerge(
                "bg-gym-card/40 backdrop-blur-md border border-gym-border/50 rounded-2xl p-3 shadow-sm",
                onClick ? "active:scale-[0.98] transition-all duration-100 cursor-pointer" : "",
                className
            )}
        >
            {children}
        </div>
    );
};
