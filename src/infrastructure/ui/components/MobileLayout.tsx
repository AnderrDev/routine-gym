import React from 'react';
import { BottomTabBar } from './BottomTabBar';
import { motion } from 'framer-motion';

interface MobileLayoutProps {
    children: React.ReactNode;
    showBottomNav?: boolean;
    className?: string; // Para clases extra si hace falta
}

export const MobileLayout: React.FC<MobileLayoutProps> = ({
    children,
    showBottomNav = true,
    className = ""
}) => {
    return (
        <div className={`min-h-screen h-dvh w-full bg-gym-dark text-white relative overflow-hidden flex flex-col ${className}`}>
            {/* Background elements minimalistas */}
            <div className="fixed top-[-10%] right-[-10%] w-[50%] h-[50%] bg-gym-accent/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="fixed bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />

            <motion.main
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="flex-1 w-full max-w-md mx-auto px-4 pt-4 pb-[calc(8rem+env(safe-area-inset-bottom))] overflow-y-auto scrollbar-hide"
            >
                {children}
            </motion.main>

            {showBottomNav && <BottomTabBar />}
        </div>
    );
};
