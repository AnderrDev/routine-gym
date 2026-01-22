import { WeeklyRoutine } from '../../../../domain/entities/WeeklyRoutine';
import { Trash2, RefreshCw, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface RoutineSettingsSectionProps {
    routine: WeeklyRoutine | null;
    onDelete: () => void;
    onRegenerate: () => void;
}

export const RoutineSettingsSection = ({ routine, onDelete, onRegenerate }: RoutineSettingsSectionProps) => {
    const navigate = useNavigate();

    if (!routine) {
        return (
            <div className="bg-gym-card/50 border border-gym-border rounded-2xl p-6 text-center space-y-3">
                <div className="w-12 h-12 bg-gym-dark rounded-full flex items-center justify-center mx-auto text-gym-text-secondary">
                    <Smartphone className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="text-white font-bold">Sin Rutina Activa</h3>
                    <p className="text-xs text-gym-text-secondary mt-1">
                        No tienes ningún plan seleccionado actualmente.
                    </p>
                </div>
                <button
                    onClick={onRegenerate}
                    className="px-4 py-2 bg-gym-accent text-white text-xs font-bold rounded-lg shadow-lg shadow-gym-accent/20 active:scale-95 transition-all"
                >
                    Crear Nueva
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <h3 className="text-xs font-bold text-gym-text-secondary uppercase tracking-wider pl-1">
                Rutina Activa
            </h3>

            <div className="bg-gym-card border border-gym-border rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-gym-border/50">
                    <div className="flex justify-between items-start mb-2">
                        <h2 className="text-lg font-black italic text-white">{routine.name}</h2>
                        <span className="bg-gym-accent/10 text-gym-accent text-[10px] font-bold px-2 py-0.5 rounded border border-gym-accent/20">
                            ACTIVA
                        </span>
                    </div>
                    <p className="text-xs text-gym-text-secondary">
                        {routine.days.length} Días • {routine.days.reduce((acc, day) => acc + day.exercises.length, 0)} Ejercicios
                    </p>
                </div>

                <div className="grid grid-cols-2 divide-x divide-gym-border/50">
                    <button
                        onClick={() => navigate('/builder', { state: { mode: 'edit' } })}
                        className="p-3 flex flex-col items-center justify-center gap-1 hover:bg-white/5 transition-colors group"
                    >
                        <span className="text-xl">✏️</span>
                        <span className="text-[10px] font-bold text-gym-text-secondary group-hover:text-white">Editar</span>
                    </button>

                    <button
                        onClick={onRegenerate}
                        className="p-3 flex flex-col items-center justify-center gap-1 hover:bg-white/5 transition-colors group"
                    >
                        <RefreshCw className="w-5 h-5 text-gray-400 group-hover:text-blue-400 transition-colors" />
                        <span className="text-[10px] font-bold text-gym-text-secondary group-hover:text-white">Regenerar</span>
                    </button>
                </div>

                <button
                    onClick={onDelete}
                    className="w-full p-3 bg-red-500/5 hover:bg-red-500/10 text-red-400 border-t border-gym-border/50 flex items-center justify-center gap-2 text-xs font-bold transition-colors"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar Rutina
                </button>
            </div>
        </div>
    );
};
