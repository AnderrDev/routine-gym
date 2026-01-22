import { WeeklyRoutine } from '../../../../domain/entities/WeeklyRoutine';

interface RoutineSetupStepProps {
    routine: WeeklyRoutine;
    onChange: (updates: Partial<WeeklyRoutine>) => void;
}

export const RoutineSetupStep = ({ routine, onChange }: RoutineSetupStepProps) => {
    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-right duration-300">
            <div className="text-center space-y-1.5 mb-6">
                <div className="w-14 h-14 bg-gym-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-3 border border-gym-accent/20">
                    <span className="text-2xl">📝</span>
                </div>
                <h2 className="text-xl font-black text-white italic">DATOS BÁSICOS</h2>
                <p className="text-xs text-gym-text-secondary">Dale una identidad a tu nueva rutina</p>
            </div>

            <div className="space-y-4">
                <div className="space-y-1.5">
                    <label className="text-[10px] text-gym-text-secondary font-bold uppercase tracking-wider ml-1">Nombre de la Rutina</label>
                    <input
                        value={routine.name}
                        onChange={(e) => onChange({ name: e.target.value })}
                        className="w-full bg-gym-card border border-gym-border rounded-xl p-3 text-base text-white font-medium focus:border-gym-accent focus:outline-none focus:ring-1 focus:ring-gym-accent/50 transition-all placeholder:text-gym-text-secondary/30"
                        placeholder="Ej: Hipertrofia 4 Días"
                        autoFocus
                    />
                </div>

                <div className="p-3 bg-gym-accent/5 border border-gym-accent/20 rounded-xl">
                    <div className="flex gap-3">
                        <span className="text-lg">💡</span>
                        <div>
                            <h4 className="text-xs font-bold text-white mb-0.5">Consejo Pro</h4>
                            <p className="text-[10px] text-gym-text-secondary leading-relaxed">
                                Un buen nombre te motiva. Intenta algo como "Operación Verano", "Fuerza Bruta" o "Destrucción de Piernas".
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
