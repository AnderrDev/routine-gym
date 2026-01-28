import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface SetUpdateModalProps {
    isOpen: boolean;
    exerciseName: string;
    setNumber: number;
    initialReps: number;
    initialWeight: number;
    onConfirm: (reps: number, weight: number) => void;
    onCancel: () => void;
    mode?: 'single' | 'all';
}

export const SetUpdateModal = ({
    isOpen,
    exerciseName,
    setNumber,
    initialReps,
    initialWeight,
    onConfirm,
    onCancel,
    mode = 'single',
    showReps = true
}: SetUpdateModalProps & { showReps?: boolean }) => {
    const [reps, setReps] = useState(initialReps);
    const [weight, setWeight] = useState(initialWeight);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setReps(initialReps);
            setWeight(initialWeight);
            setIsSaving(false);
        }
    }, [isOpen, initialReps, initialWeight]);

    const handleConfirm = async () => {
        setIsSaving(true);
        await onConfirm(reps, weight);
        setIsSaving(false);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={onCancel}>
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-[280px] bg-gym-dark border border-gym-border rounded-2xl p-6 shadow-2xl space-y-6"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="space-y-1 text-center">
                        <h3 className="text-gym-accent font-bold uppercase tracking-widest text-xs">
                            {mode === 'all' ? 'TODOS LOS SETS' : (!showReps ? 'ACTUALIZAR PESO' : `Set ${setNumber}`)}
                        </h3>
                        <p className="text-white font-black text-lg leading-tight line-clamp-2">{exerciseName}</p>
                    </div>

                    <div className="flex flex-col gap-6">
                        {/* Weight Control */}
                        <div className="space-y-2">
                            <p className="text-[10px] text-center text-gym-text-secondary uppercase font-bold tracking-wider">
                                Peso (KG)
                            </p>
                            <div className="flex items-center justify-center gap-4">
                                <button
                                    onClick={() => setWeight(Math.max(0, weight - 2.5))}
                                    className="w-10 h-10 rounded-xl bg-gym-card border border-gym-border flex items-center justify-center text-white active:scale-90 transition-transform"
                                >
                                    <span className="mb-1 text-lg font-bold text-gym-text-secondary">-</span>
                                </button>
                                <div className="w-20 text-center">
                                    <span className="text-3xl font-black text-white tabular-nums tracking-tighter">
                                        {weight}
                                    </span>
                                    <span className="text-[10px] text-gym-text-secondary font-bold ml-1">KG</span>
                                </div>
                                <button
                                    onClick={() => setWeight(weight + 2.5)}
                                    className="w-10 h-10 rounded-xl bg-gym-card border border-gym-border flex items-center justify-center text-white active:scale-90 transition-transform"
                                >
                                    <span className="mb-0.5 text-lg font-bold text-gym-text-secondary">+</span>
                                </button>
                            </div>
                        </div>

                        {/* Reps Control */}
                        {showReps && (
                            <div className="space-y-2">
                                <p className="text-[10px] text-center text-gym-text-secondary uppercase font-bold tracking-wider">
                                    Repeticiones
                                </p>
                                <div className="flex items-center justify-center gap-4">
                                    <button
                                        onClick={() => setReps(Math.max(0, reps - 1))}
                                        className="w-10 h-10 rounded-xl bg-gym-card border border-gym-border flex items-center justify-center text-white active:scale-90 transition-transform"
                                    >
                                        <span className="mb-1 text-lg font-bold text-gym-text-secondary">-</span>
                                    </button>
                                    <div className="w-20 text-center">
                                        <span className="text-3xl font-black text-gym-accent tabular-nums tracking-tighter">
                                            {reps}
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => setReps(reps + 1)}
                                        className="w-10 h-10 rounded-xl bg-gym-card border border-gym-border flex items-center justify-center text-white active:scale-90 transition-transform"
                                    >
                                        <span className="mb-0.5 text-lg font-bold text-gym-text-secondary">+</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="pt-2">
                        <button
                            onClick={handleConfirm}
                            disabled={isSaving}
                            className="w-full bg-gym-accent text-black font-black py-3.5 rounded-xl text-sm uppercase tracking-wider active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-gym-accent/20 flex items-center justify-center gap-2"
                        >
                            {isSaving ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                    <span>Guardando</span>
                                </>
                            ) : (
                                mode === 'all' ? 'COMPLETAR TODOS' : (!showReps ? 'Guardar Peso' : 'Completar Set')
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
