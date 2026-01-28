import { WeeklyRoutine } from '../../../../domain/entities/WeeklyRoutine';
import { Exercise } from '../../../../domain/entities/Exercise';
import { Trash2, Plus, Dumbbell } from 'lucide-react';

interface ExerciseSelectionStepProps {
    routine: WeeklyRoutine;
    onChange: (updates: Partial<WeeklyRoutine>) => void;
    onOpenExerciseModal: (dayIndex: number) => void;
}

export const ExerciseSelectionStep = ({ routine, onChange, onOpenExerciseModal }: ExerciseSelectionStepProps) => {

    const handleRemoveExercise = (dayIndex: number, exerciseIndex: number) => {
        const newDays = [...routine.days];
        newDays[dayIndex] = {
            ...newDays[dayIndex],
            exercises: newDays[dayIndex].exercises.filter((_, i) => i !== exerciseIndex)
        };
        onChange({ days: newDays });
    };

    const handleUpdateExercise = (dayIndex: number, exerciseIndex: number, field: keyof Exercise, value: any) => {
        const newDays = [...routine.days];
        const exercises = [...newDays[dayIndex].exercises];
        exercises[exerciseIndex] = { ...exercises[exerciseIndex], [field]: value };
        newDays[dayIndex] = { ...newDays[dayIndex], exercises };
        onChange({ days: newDays });
    };

    return (
        <div className="space-y-6 pb-20 animate-in fade-in slide-in-from-right duration-300">
            <div className="text-center space-y-1.5">
                <h2 className="text-xl font-black text-white italic">EJERCICIOS</h2>
                <p className="text-xs text-gym-text-secondary">Arma tu plan de batalla</p>
            </div>

            <div className="space-y-5">
                {routine.days.map((day, dayIndex) => (
                    <div key={day.id || dayIndex} className="space-y-2.5">
                        <div className="flex items-center gap-3 sticky top-14 z-20 bg-gym-dark/95 backdrop-blur py-1.5 border-b border-gym-border/50">
                            <span className="text-[10px] font-black text-gym-accent bg-gym-accent/10 px-1.5 py-0.5 rounded uppercase">DÍA {day.dayNumber}</span>
                            <h3 className="font-bold text-white text-sm truncate">{day.name}</h3>
                        </div>

                        <div className="space-y-2.5 pl-2 sm:pl-4 border-l-2 border-gym-border/30 ml-2 sm:ml-0">
                            {day.exercises.length === 0 ? (
                                <div className="p-3 rounded-lg border-2 border-dashed border-gym-border/30 flex flex-col items-center justify-center text-gym-text-secondary gap-1.5 bg-gym-card/20">
                                    <Dumbbell className="w-6 h-6 opacity-20" />
                                    <p className="text-[10px] font-medium">Sin ejercicios</p>
                                </div>
                            ) : (
                                day.exercises.map((ex, exIndex) => (
                                    <div key={exIndex} className="bg-gym-card border border-gym-border rounded-lg p-2.5 flex flex-col gap-2.5 relative group">
                                        <div className="flex justify-between items-start pr-7">
                                            <h4 className="font-bold text-white text-xs leading-tight">{ex.name}</h4>
                                            <button
                                                onClick={() => handleRemoveExercise(dayIndex, exIndex)}
                                                className="absolute top-1.5 right-1.5 p-1 text-gym-text-secondary hover:text-red-400 rounded-lg hover:bg-red-400/10 transition-colors"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 items-end">
                                            <div className="bg-gym-dark/50 rounded p-1.5 border border-gym-border/30">
                                                <label className="text-[8px] text-gym-text-secondary font-bold uppercase block mb-0.5">Series</label>
                                                <input
                                                    type="number"
                                                    value={ex.sets}
                                                    onChange={(e) => handleUpdateExercise(dayIndex, exIndex, 'sets', parseInt(e.target.value) || 0)}
                                                    className="bg-transparent w-full font-black text-white text-xs text-center focus:outline-none focus:text-gym-accent"
                                                />
                                            </div>
                                            <div className="bg-gym-dark/50 rounded p-1.5 border border-gym-border/30">
                                                <label className="text-[8px] text-gym-text-secondary font-bold uppercase block mb-0.5">Reps</label>
                                                <input
                                                    type="text"
                                                    value={ex.reps}
                                                    onChange={(e) => handleUpdateExercise(dayIndex, exIndex, 'reps', e.target.value)}
                                                    className="bg-transparent w-full font-black text-white text-xs text-center focus:outline-none focus:text-gym-accent"
                                                />
                                            </div>
                                            <div className="bg-gym-dark/50 rounded p-1.5 border border-gym-border/30">
                                                <label className="text-[8px] text-gym-text-secondary font-bold uppercase block mb-0.5">Peso (kg)</label>
                                                <input
                                                    type="number"
                                                    placeholder="0"
                                                    step="0.5"
                                                    value={ex.defaultWeight || ''}
                                                    onChange={(e) => handleUpdateExercise(dayIndex, exIndex, 'defaultWeight', parseFloat(e.target.value) || 0)}
                                                    className="bg-transparent w-full font-black text-white text-xs text-center focus:outline-none focus:text-gym-accent placeholder:text-gym-text-secondary/50"
                                                />
                                            </div>
                                            <div className="bg-gym-dark/50 rounded p-1.5 border border-gym-border/30">
                                                <label className="text-[8px] text-gym-text-secondary font-bold uppercase block mb-0.5">Descanso (s)</label>
                                                <input
                                                    type="number"
                                                    placeholder="Auto"
                                                    value={ex.restTime || ''}
                                                    onChange={(e) => handleUpdateExercise(dayIndex, exIndex, 'restTime', parseInt(e.target.value) || 0)}
                                                    className="bg-transparent w-full font-black text-white text-xs text-center focus:outline-none focus:text-gym-accent placeholder:text-gym-text-secondary/50"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}

                            <button
                                onClick={() => onOpenExerciseModal(dayIndex)}
                                className="w-full py-2.5 bg-gym-card/50 hover:bg-gym-card border border-gym-border rounded-lg text-gym-accent font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98]"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Añadir Ejercicio
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
