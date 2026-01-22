import { Link, useLocation } from 'react-router-dom';
import { Home, History, User } from 'lucide-react';
import { clsx } from 'clsx';

export const BottomTabBar = () => {
    const location = useLocation();
    const currentPath = location.pathname;

    const tabs = [
        { path: '/', icon: Home, label: 'Rutina' },
        { path: '/history', icon: History, label: 'Historial' },
        { path: '/settings', icon: User, label: 'Perfil' },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-5 pt-2 bg-gym-dark/95 backdrop-blur-md border-t border-gym-border/50">
            <div className="max-w-md mx-auto flex justify-between items-end">
                {tabs.map((tab) => {
                    const isActive = currentPath === tab.path;
                    return (
                        <Link
                            key={tab.path}
                            to={tab.path}
                            className="flex-1 flex flex-col items-center gap-1 group"
                        >
                            <div className={clsx(
                                "p-2.5 rounded-xl transition-all duration-300",
                                isActive
                                    ? "bg-gym-accent text-white shadow-[0_0_12px_rgba(239,68,68,0.4)] translate-y-[-4px]"
                                    : "text-gym-text-secondary group-hover:text-white hover:bg-white/5"
                            )}>
                                <tab.icon className={clsx("w-5 h-5", isActive && "stroke-[2.5]")} />
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};
