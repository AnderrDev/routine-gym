import { WeeklyRoutine } from '../../../../domain/entities/WeeklyRoutine';
import { WorkoutDay } from '../../../../domain/entities/WorkoutDay';
import { Trash2, Plus, GripVertical } from 'lucide-react';
import { clsx } from 'clsx';

interface DayConfigStepProps {
    routine: WeeklyRoutine;
    onChange: (updates: Partial<WeeklyRoutine>) => void;
}

export const DayConfigStep = ({ routine, onChange }: DayConfigStepProps) => {

    const handleAddDay = () => {
        if (routine.days.length >= 7) return;
        const newDayNumber = routine.days.length + 1;
        const newDay: WorkoutDay = {
            id: crypto.randomUUID(),
            dayNumber: newDayNumber,
            name: `Día ${newDayNumber}`,
            focus: '',
            exercises: []
        };

        onChange({ days: [...routine.days, newDay] });
    };

    const handleRemoveDay = (dayId: string) => {
        const newDays = routine.days
            .filter(d => d.id !== dayId)
            .map((d, index) => ({ ...d, dayNumber: index + 1 })); // Renumerar

        onChange({ days: newDays });
    };

    const handleUpdateDay = (dayId: string, updates: Partial<WorkoutDay>) => {
        const newDays = routine.days.map(d =>
            d.id === dayId ? { ...d, ...updates } : d
        );
        onChange({ days: newDays });
    };

    return (
        <div className="space-y-5 animate-in fade-in slide-in-from-right duration-300">
            <div className="text-center space-y-1.5 mb-4">
                <h2 className="text-xl font-black text-white italic">ESTRUCTURA</h2>
                <p className="text-xs text-gym-text-secondary">Define tus días de entrenamiento</p>
            </div>

            <div className="space-y-2.5">
                {routine.days.map((day, index) => (
                    <div key={day.id || index} className="group relative bg-gym-card border border-gym-border rounded-xl p-3 transition-all hover:border-gym-border/80">
                        <div className="flex items-start gap-3">
                            <div className="flex flex-col items-center justify-center w-7 h-7 rounded-lg bg-gym-dark text-gym-text font-bold text-[10px] shrink-0 mt-1.5">
                                {day.dayNumber}
                            </div>

                            <div className="flex-1 space-y-2">
                                <div className="flex flex-col gap-0.5">
                                    <label className="text-[9px] text-gym-text-secondary font-bold uppercase tracking-wider">Nombre del Día</label>
                                    <input
                                        value={day.name}
                                        onChange={(e) => handleUpdateDay(day.id, { name: e.target.value })}
                                        className="bg-transparent border-b border-gym-border/50 py-0.5 text-white font-bold text-base focus:outline-none focus:border-gym-accent w-full placeholder:text-gray-700"
                                        placeholder="Ej: Pecho y Tríceps"
                                    />
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <label className="text-[9px] text-gym-text-secondary font-bold uppercase tracking-wider">Enfoque (Opcional)</label>
                                    <input
                                        value={day.focus}
                                        onChange={(e) => handleUpdateDay(day.id, { focus: e.target.value })}
                                        className="bg-transparent border-b border-gym-border/30 py-0.5 text-gym-text-secondary text-xs focus:outline-none focus:border-gym-accent w-full focus:text-white transition-colors"
                                        placeholder="Ej: Fuerza máxima"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => handleRemoveDay(day.id)}
                                className="p-1.5 text-gym-text-secondary hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors absolute top-2 right-2"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <button
                onClick={handleAddDay}
                disabled={routine.days.length >= 7}
                className="w-full py-2.5 border-2 border-dashed border-gym-border rounded-xl text-gym-text-secondary hover:text-white hover:border-gym-accent hover:bg-gym-accent/5 transition-all font-bold text-xs flex items-center justify-center gap-2 group"
            >
                <div className="w-5 h-5 rounded-full bg-gym-card border border-gym-border flex items-center justify-center group-hover:border-gym-accent transition-colors">
                    <Plus className="w-3 h-3" />
                </div>
                {routine.days.length >= 7 ? 'Máximo alcanzado' : 'Añadir Día'}
            </button>
        </div>
    );
};
