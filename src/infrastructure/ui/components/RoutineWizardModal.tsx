import React, { useState } from 'react';
import { Calendar, Target, Medal, Dumbbell, Flame, Trophy, Activity, ArrowLeft, Send } from 'lucide-react';

interface RoutineWizardModalProps {
    isOpen: boolean;
    onClose: () => void;
    onGenerate: (config: { trainingDays: number; goal: string; experienceLevel: string }) => Promise<void>;
    initialData?: {
        goal?: string;
        experienceLevel?: string;
    };
}

export const RoutineWizardModal: React.FC<RoutineWizardModalProps> = ({
    isOpen,
    onClose,
    onGenerate,
    initialData
}) => {
    const [step, setStep] = useState(1);
    const [trainingDays, setTrainingDays] = useState(3);
    const [goal, setGoal] = useState(initialData?.goal || 'gain_muscle');
    const [experienceLevel, setExperienceLevel] = useState(initialData?.experienceLevel || 'beginner');
    const [isSubmitting, setIsSubmitting] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            await onGenerate({ trainingDays, goal, experienceLevel });
            onClose();
        } catch (error) {
            console.error('Error in wizard:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />

            {/* ModalContent */}
            <div className="relative bg-gym-dark border border-gym-border w-full max-w-md rounded-[2rem] overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
                {/* Progress Bar */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gym-border/30">
                    <div
                        className="h-full bg-gym-accent transition-all duration-500"
                        style={{ width: `${(step / 3) * 100}%` }}
                    />
                </div>

                <div className="p-6 pt-8">
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <span className="text-gym-accent block mb-3 flex justify-center">
                                    <Calendar className="w-8 h-8" />
                                </span>
                                <h3 className="text-white font-black text-xl uppercase italic tracking-tighter">¿Cuántos días entrenarás?</h3>
                                <p className="text-gym-text-secondary text-xs mt-2 px-4">Días a la semana que dedicarás a tu templo.</p>
                            </div>
                            <div className="grid grid-cols-5 gap-2">
                                {[2, 3, 4, 5, 6].map((day) => (
                                    <button
                                        key={day}
                                        onClick={() => setTrainingDays(day)}
                                        className={`py-3 rounded-xl font-bold transition-all text-sm ${trainingDays === day
                                            ? 'bg-gym-accent text-white shadow-lg shadow-gym-accent/20 scale-105'
                                            : 'bg-gym-card text-gym-text-secondary border border-gym-border hover:border-gym-accent/50'
                                            }`}
                                    >
                                        {day}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-5">
                            <div className="text-center">
                                <span className="text-gym-accent block mb-3 flex justify-center">
                                    <Target className="w-8 h-8" />
                                </span>
                                <h3 className="text-white font-black text-xl uppercase italic tracking-tighter">Confirma tu Objetivo</h3>
                                <p className="text-gym-text-secondary text-xs mt-2">¿En qué misión estás enfocado hoy?</p>
                            </div>
                            <div className="space-y-2.5">
                                {[
                                    { id: 'gain_muscle', label: 'Ganar Músculo', icon: Dumbbell },
                                    { id: 'lose_weight', label: 'Perder Peso', icon: Flame },
                                    { id: 'strength', label: 'Fuerza Máxima', icon: Trophy },
                                    { id: 'endurance', label: 'Resistencia', icon: Activity },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setGoal(item.id)}
                                        className={`w-full flex items-center justify-between p-3.5 rounded-xl font-bold transition-all border text-sm ${goal === item.id
                                            ? 'bg-gym-accent/10 border-gym-accent text-white'
                                            : 'bg-gym-card border-gym-border text-gym-text-secondary'
                                            }`}
                                    >
                                        <span className="flex items-center gap-2">
                                            <item.icon className="w-4 h-4" />
                                            {item.label}
                                        </span>
                                        {goal === item.id && <div className="w-1.5 h-1.5 bg-gym-accent rounded-full animate-pulse" />}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-5">
                            <div className="text-center">
                                <span className="text-gym-accent block mb-3 flex justify-center">
                                    <Medal className="w-8 h-8" />
                                </span>
                                <h3 className="text-white font-black text-xl uppercase italic tracking-tighter">Nivel de Guerrero</h3>
                                <p className="text-gym-text-secondary text-xs mt-2">Dinos con honestidad tu experiencia real.</p>
                            </div>
                            <div className="space-y-2.5">
                                {[
                                    { id: 'beginner', label: 'Principiante', desc: 'Recién empezando el camino' },
                                    { id: 'intermediate', label: 'Intermedio', desc: 'Ya conozco la técnica básica' },
                                    { id: 'advanced', label: 'Avanzado', desc: 'Las pesas son mi ADN' },
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setExperienceLevel(item.id)}
                                        className={`w-full text-left p-3.5 rounded-xl transition-all border ${experienceLevel === item.id
                                            ? 'bg-gym-accent/10 border-gym-accent'
                                            : 'bg-gym-card border-gym-border'
                                            }`}
                                    >
                                        <p className={`font-bold text-sm ${experienceLevel === item.id ? 'text-white' : 'text-gym-text-secondary'}`}>{item.label}</p>
                                        <p className="text-[10px] text-gym-text-secondary uppercase tracking-widest mt-0.5">{item.desc}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3 mt-8">
                        {step > 1 && (
                            <button
                                onClick={() => setStep(step - 1)}
                                className="bg-gym-card text-white py-3 px-5 rounded-xl font-bold border border-gym-border hover:bg-gym-border transition-all flex items-center justify-center"
                            >
                                <ArrowLeft className="w-5 h-5" />
                            </button>
                        )}
                        {step < 3 ? (
                            <button
                                onClick={() => setStep(step + 1)}
                                className="flex-1 bg-gym-accent hover:bg-gym-accent-secondary text-black py-3 rounded-xl font-bold uppercase tracking-wider transition-all shadow-lg shadow-gym-accent/20 text-xs"
                            >
                                Siguiente
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                className="flex-1 bg-gym-accent hover:bg-gym-accent-secondary text-black py-3 rounded-xl font-bold uppercase tracking-wider transition-all shadow-lg shadow-gym-accent/30 disabled:opacity-50 text-xs flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? (
                                    'Construyendo...'
                                ) : (
                                    <>
                                        <Send className="w-4 h-4" /> Generar Mi Plan
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
