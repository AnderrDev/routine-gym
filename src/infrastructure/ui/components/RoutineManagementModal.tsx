import React from 'react';
import { useNavigate } from 'react-router-dom';

interface RoutineManagementModalProps {
    isOpen: boolean;
    onClose: () => void;
    onDelete: () => void;
    onRegenerate: () => void;
    routineName: string;
}

export const RoutineManagementModal: React.FC<RoutineManagementModalProps> = ({
    isOpen,
    onClose,
    onDelete,
    onRegenerate,
    routineName
}) => {
    const navigate = useNavigate();

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#141414] w-full max-w-sm rounded-3xl border border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">

                <div className="p-6 text-center border-b border-slate-800">
                    <h3 className="text-xl font-bold text-white mb-1">Gestionar Rutina</h3>
                    <p className="text-slate-500 text-sm">{routineName}</p>
                </div>

                <div className="p-4 space-y-3">
                    <button
                        onClick={() => {
                            navigate('/builder', { state: { mode: 'edit' } });
                            onClose();
                        }}
                        className="w-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition-all"
                    >
                        <span>✏️</span> Editar Rutina
                    </button>

                    <button
                        onClick={() => {
                            onRegenerate();
                            onClose();
                        }}
                        className="w-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-white font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition-all"
                    >
                        <span>✨</span> Nueva Sugerencia (IA)
                    </button>

                    <button
                        onClick={() => {
                            if (window.confirm('¿Estás seguro de que quieres eliminar esta rutina? Esta acción no se puede deshacer.')) {
                                onDelete();
                            }
                        }}
                        className="w-full bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 font-semibold py-4 rounded-xl flex items-center justify-center gap-3 transition-all mt-4"
                    >
                        <span>🗑️</span> Eliminar Rutina
                    </button>
                </div>

                <div className="p-4 bg-slate-900/50 border-t border-slate-800">
                    <button
                        onClick={onClose}
                        className="w-full text-slate-500 hover:text-white font-medium py-2 transition-colors"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};
