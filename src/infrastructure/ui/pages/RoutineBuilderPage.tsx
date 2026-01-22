import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';
import { Exercise } from '../../../domain/entities/Exercise';
import { CatalogExercise } from '../../../domain/entities/CatalogExercise';
import { NestApiRoutineRepository } from '../../api/NestApiRoutineRepository';
import { MobileLayout } from '../components/MobileLayout';
import { StepIndicator } from '../components/StepIndicator';
import { RoutineSetupStep } from '../components/builder/RoutineSetupStep';
import { DayConfigStep } from '../components/builder/DayConfigStep';
import { ExerciseSelectionStep } from '../components/builder/ExerciseSelectionStep';
import { ExerciseSelectorModal } from '../components/ExerciseSelectorModal';
import { ArrowLeft, ArrowRight, Save, X } from 'lucide-react';
import { clsx } from 'clsx';

const STEPS = 3;

export const RoutineBuilderPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [currentStep, setCurrentStep] = useState(1);
    const [isSaving, setIsSaving] = useState(false);

    // Estado de la rutina
    const [routine, setRoutine] = useState<WeeklyRoutine>({
        id: '',
        name: '',
        days: [
            { id: '1', dayNumber: 1, name: 'Día 1', focus: '', exercises: [] },
            { id: '2', dayNumber: 2, name: 'Día 2', focus: '', exercises: [] },
            { id: '3', dayNumber: 3, name: 'Día 3', focus: '', exercises: [] },
        ]
    });

    // Estado para modal de ejercicios
    const [activeDayIndex, setActiveDayIndex] = useState<number | null>(null);
    const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);

    const routineRepository = new NestApiRoutineRepository();

    // Cargar si es edición
    useEffect(() => {
        const loadExisting = async () => {
            if (location.state?.mode === 'edit') {
                const existing = await routineRepository.load();
                if (existing) {
                    setRoutine(existing);
                }
            }
        };
        loadExisting();
    }, [location.state]);

    const handleNext = () => {
        if (currentStep < STEPS) setCurrentStep(curr => curr + 1);
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(curr => curr - 1);
        else navigate(-1); // Salir si estamos en paso 1
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Validaciones básicas
            if (!routine.name.trim()) {
                alert('Por favor ponle un nombre a tu rutina');
                setCurrentStep(1);
                setIsSaving(false);
                return;
            }

            await routineRepository.save(routine);
            navigate('/', { replace: true });
        } catch (error) {
            console.error(error);
            alert('Error al guardar la rutina');
        } finally {
            setIsSaving(false);
        }
    };

    const handleOpenExerciseModal = (dayIndex: number) => {
        setActiveDayIndex(dayIndex);
        setIsExerciseModalOpen(true);
    };

    const handleSelectExercise = (catalogExercise: CatalogExercise) => {
        if (activeDayIndex === null) return;

        const newExercise: Exercise = {
            id: catalogExercise.id,
            name: catalogExercise.name,
            sets: 3,
            reps: "8-12",
            isFinisher: false
        };

        const newDays = [...routine.days];
        newDays[activeDayIndex].exercises.push(newExercise);

        setRoutine({ ...routine, days: newDays });
        setIsExerciseModalOpen(false);
        setActiveDayIndex(null);
    };

    return (
        <div className="min-h-screen bg-gym-dark text-white flex flex-col">
            {/* Header Navegación */}
            <div className="sticky top-0 z-50 bg-gym-dark/95 backdrop-blur-md border-b border-gym-border/50 px-3 py-2.5 flex items-center justify-between">
                <button
                    onClick={handleBack}
                    className="p-1.5 -ml-1 text-gym-text-secondary hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>

                <span className="font-bold text-xs tracking-wide">
                    {currentStep === 1 ? 'CONFIGURACIÓN' : currentStep === 2 ? 'DÍAS' : 'EJERCICIOS'}
                </span>

                <button
                    onClick={() => navigate('/')}
                    className="p-1.5 -mr-1 text-gym-text-secondary hover:text-red-400 transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Contenido Principal */}
            <div className="flex-1 px-4 pt-5 pb-28 max-w-lg mx-auto w-full">
                <StepIndicator currentStep={currentStep} totalSteps={STEPS} />

                {currentStep === 1 && (
                    <RoutineSetupStep
                        routine={routine}
                        onChange={(updates) => setRoutine(prev => ({ ...prev, ...updates }))}
                    />
                )}

                {currentStep === 2 && (
                    <DayConfigStep
                        routine={routine}
                        onChange={(updates) => setRoutine(prev => ({ ...prev, ...updates }))}
                    />
                )}

                {currentStep === 3 && (
                    <ExerciseSelectionStep
                        routine={routine}
                        onChange={(updates) => setRoutine(prev => ({ ...prev, ...updates }))}
                        onOpenExerciseModal={handleOpenExerciseModal}
                    />
                )}
            </div>

            {/* Footer Flotante de Acción */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-gym-dark via-gym-dark/95 to-transparent z-40">
                <div className="max-w-lg mx-auto flex gap-2.5">
                    {currentStep > 1 && (
                        <button
                            onClick={handleBack}
                            className="px-4 py-2.5 rounded-xl font-bold text-gym-text bg-gym-card border border-gym-border active:scale-95 transition-all text-xs"
                        >
                            Atrás
                        </button>
                    )}

                    {currentStep < STEPS ? (
                        <button
                            onClick={handleNext}
                            className="flex-1 py-2.5 bg-gym-accent text-white font-bold rounded-xl shadow-lg shadow-gym-accent/20 active:scale-95 transition-all flex items-center justify-center gap-2 text-xs"
                        >
                            Siguiente <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex-1 py-2.5 bg-gym-accent text-white font-bold rounded-xl shadow-lg shadow-gym-accent/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-xs"
                        >
                            {isSaving ? (
                                <>Guardando...</>
                            ) : (
                                <>
                                    <Save className="w-3.5 h-3.5" />
                                    Guardar
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            <ExerciseSelectorModal
                isOpen={isExerciseModalOpen}
                onClose={() => setIsExerciseModalOpen(false)}
                onSelect={handleSelectExercise}
            />
        </div>
    );
};
