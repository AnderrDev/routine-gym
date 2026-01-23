import { useState, useEffect, useRef } from 'react';
import { Exercise } from '../../../domain/entities/Exercise';
import { MobileCard } from './MobileCard';
import { Check, Clock, Info, BarChart2 } from 'lucide-react';
import { clsx } from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { getRestTime, notifyTimerComplete, getTargetReps } from '../utils/timerUtils';

interface ExerciseCardProps {
  exercise: Exercise;
  completed?: boolean;
  weight?: number;
  suggestedWeight?: { weight: number; reason: 'increase' | 'maintain' | 'decrease' | 'new' } | null;
  completedSets?: boolean[];
  repsPerSet?: (number | undefined)[];
  onToggleComplete?: () => void;
  onWeightChange?: (weight: number | undefined) => void;
  onShowInfo?: () => void;
  onShowStats?: () => void;
  onToggleSet?: (setIndex: number, reps?: number) => void;
}



export const ExerciseCard = ({
  exercise,
  completed = false,
  weight,
  suggestedWeight,
  completedSets,
  repsPerSet,
  onToggleComplete,
  onWeightChange,
  onShowInfo,
  onShowStats,
  onToggleSet
}: ExerciseCardProps) => {
  const [isEditingWeight, setIsEditingWeight] = useState(false);
  const [weightInput, setWeightInput] = useState(weight?.toString() || '');
  const [activeTimer, setActiveTimer] = useState<{ setIndex: number; timeLeft: number } | null>(null);

  // State for Rep Input Modal
  const [activeSetModal, setActiveSetModal] = useState<{ setIndex: number; currentReps: number } | null>(null);
  const [isConfirmingSet, setIsConfirmingSet] = useState(false);

  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerStartTimeRef = useRef<number | null>(null);
  const timerDurationRef = useRef<number | null>(null);
  const previousCompletedSetsRef = useRef<boolean[]>([]);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!isEditingWeight) {
      setWeightInput(weight?.toString() || '');
    }
  }, [weight, isEditingWeight]);

  useEffect(() => {
    if (!completedSets || exercise.isFinisher) {
      previousCompletedSetsRef.current = completedSets ? [...completedSets] : [];
      return;
    }

    const previous = previousCompletedSetsRef.current;
    const current = completedSets;

    if (previous.length === 0 || previous.length !== current.length) {
      previousCompletedSetsRef.current = [...current];
      return;
    }

    for (let i = 0; i < current.length; i++) {
      if (!previous[i] && current[i]) {
        const totalSets = exercise.sets;
        if (i < totalSets - 1) {
          // Use custom rest time if defined and valid, otherwise calculate from reps
          const restTime = (exercise.restTime && exercise.restTime > 0)
            ? exercise.restTime
            : getRestTime(exercise.reps);

          const startTime = Date.now();
          timerStartTimeRef.current = startTime;
          timerDurationRef.current = restTime;
          setActiveTimer({ setIndex: i, timeLeft: restTime });
        }
        break;
      }
    }

    previousCompletedSetsRef.current = [...current];
  }, [completedSets, exercise.reps, exercise.sets, exercise.isFinisher]);

  useEffect(() => {
    if (activeTimer && !timerIntervalRef.current && timerStartTimeRef.current !== null && timerDurationRef.current !== null) {
      const updateTimer = () => {
        if (timerStartTimeRef.current === null || timerDurationRef.current === null) return;

        const elapsed = Math.floor((Date.now() - timerStartTimeRef.current) / 1000);
        const timeLeft = Math.max(0, timerDurationRef.current - elapsed);

        setActiveTimer(prev => {
          if (!prev) return null;
          if (timeLeft <= 0) {
            notifyTimerComplete(exercise.name, prev.setIndex);
            timerStartTimeRef.current = null;
            timerDurationRef.current = null;
            if (timerIntervalRef.current) {
              clearInterval(timerIntervalRef.current);
              timerIntervalRef.current = null;
            }
            return null;
          }
          if (prev.timeLeft === timeLeft) return prev;
          return { ...prev, timeLeft };
        });
      };

      timerIntervalRef.current = setInterval(updateTimer, 1000);

      const handleVisibilityChange = () => {
        if (document.visibilityState === 'visible') {
          updateTimer();
        }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }
  }, [!!activeTimer, exercise.name]);

  const handleSkipTimer = () => {
    setActiveTimer(null);
    timerStartTimeRef.current = null;
    timerDurationRef.current = null;
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  const handleWeightBlur = () => {
    setIsEditingWeight(false);
    const trimmed = weightInput.trim();
    if (trimmed === '') {
      if (onWeightChange) onWeightChange(undefined);
      return;
    }

    const numWeight = parseFloat(trimmed);
    if (!isNaN(numWeight) && numWeight >= 0 && isFinite(numWeight)) {
      if (onWeightChange) onWeightChange(numWeight);
    } else {
      setWeightInput(weight?.toString() || '');
    }
  };

  const handleWeightKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.currentTarget.blur();
    else if (e.key === 'Escape') {
      setWeightInput(weight?.toString() || '');
      setIsEditingWeight(false);
    }
  };

  // Set Click Handler
  const handleSetClick = (setIndex: number) => {
    if (!onToggleSet) return;

    const isCompleted = completedSets?.[setIndex] || false;

    // If set is already completed, toggle it off directly (uncomplete it)
    if (isCompleted) {
      onToggleSet(setIndex); // Call without reps to toggle off
      return;
    }

    // If set is not completed, open modal to input reps
    const targetReps = getTargetReps(exercise.reps);
    setActiveSetModal({
      setIndex,
      currentReps: targetReps
    });
  };

  const confirmSetReps = async () => {
    if (activeSetModal && onToggleSet) {
      setIsConfirmingSet(true);
      try {
        await onToggleSet(activeSetModal.setIndex, activeSetModal.currentReps);
      } finally {
        setIsConfirmingSet(false);
        setActiveSetModal(null);
      }
    }
  };

  return (
    <MobileCard
      className={clsx(
        "relative transition-all duration-300 overflow-hidden",
        completed ? "opacity-60 grayscale border-gym-border/30" : "hover:border-gym-accent/50",
        exercise.isFinisher && !completed && "bg-gradient-to-br from-gym-accent/10 to-transparent border-gym-accent/30"
      )}
    >
      <div className="flex gap-3">
        {/* Main Toggle Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete && onToggleComplete();
          }}
          className={clsx(
            "w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center transition-all duration-300 active:scale-90 border-2",
            completed
              ? "bg-gym-accent border-gym-accent text-white shadow-lg shadow-gym-accent/20"
              : "bg-transparent border-gym-border text-transparent hover:border-gym-accent/50"
          )}
        >
          <Check className={clsx("w-6 h-6 stroke-[3]", completed ? "opacity-100 scale-100" : "opacity-0 scale-50")} />
        </button>

        <div className="flex-1 min-w-0 pt-0.5">
          <div className="flex justify-between items-start gap-2">
            <h3 className={clsx(
              "font-bold text-sm sm:text-base leading-tight",
              completed && "line-through text-gym-text-secondary"
            )}>
              {exercise.name}
            </h3>
            {exercise.isFinisher && (
              <span className="px-1.5 py-0.5 text-[9px] font-bold bg-gym-accent text-white rounded-md whitespace-nowrap">
                FINISHER
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 mb-2 text-xs text-gym-text-secondary">
            <span className="flex items-center gap-1 font-medium">
              <span className="text-white">{exercise.sets}</span> Series
            </span>
            <span className="flex items-center gap-1 font-medium">
              <span className="text-white">{exercise.reps}</span> Reps
            </span>
            {onWeightChange && (
              <div
                onClick={(e) => { e.stopPropagation(); setIsEditingWeight(true); }}
                className="flex items-center gap-1 font-bold text-gym-accent py-0 px-1.5 bg-gym-accent/10 rounded-md cursor-text min-w-[50px] justify-center"
              >
                {isEditingWeight ? (
                  <input
                    autoFocus
                    type="number"
                    inputMode="decimal"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    onBlur={handleWeightBlur}
                    onKeyDown={handleWeightKeyDown}
                    onClick={(e) => e.stopPropagation()}
                    className="w-10 bg-transparent text-center focus:outline-none text-xs"
                  />
                ) : (
                  <span className="text-xs">{weight ? `${weight}kg` : 'Peso?'}</span>
                )}
              </div>
            )}

            {suggestedWeight && !weight && (
              <div className="flex items-center gap-1 text-[10px] bg-gym-card border border-gym-accent/30 text-gym-accent px-1.5 py-0.5 rounded animate-in fade-in zoom-in ml-1">
                <span>Sugerido: {suggestedWeight.weight}kg</span>
                {suggestedWeight.reason === 'increase' && <span className="text-xs">↑</span>}
              </div>
            )}
          </div>

          {/* Set Bubbles */}
          {onToggleSet && exercise.sets > 0 && !exercise.isFinisher && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {Array.from({ length: exercise.sets }, (_, i) => {
                const isSetCompleted = completedSets?.[i] || false;
                const loggedReps = repsPerSet?.[i];

                return (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); handleSetClick(i); }}
                    className={clsx(
                      "w-7 h-7 rounded-md text-[10px] font-bold flex items-center justify-center transition-all duration-200 border",
                      isSetCompleted
                        ? "bg-gym-accent text-white border-gym-accent"
                        : "bg-gym-dark/50 text-gym-text-secondary border-gym-border hover:border-gym-accent/50"
                    )}
                  >
                    {loggedReps ? loggedReps : (i + 1)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Active Timer Overlay or Inline */}
      <AnimatePresence>
        {activeTimer && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-2 overflow-hidden"
          >
            <div className="bg-gym-dark/80 rounded-lg p-2 border border-gym-border flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gym-accent/20 flex items-center justify-center text-gym-accent animate-pulse">
                  <Clock className="w-3 h-3" />
                </div>
                <div>
                  <p className="text-[10px] text-gym-text-secondary font-bold uppercase">Descanso</p>
                  <p className="text-sm font-black text-white tabular-nums">{activeTimer.timeLeft}s</p>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleSkipTimer(); }}
                className="text-[10px] font-bold text-gym-accent uppercase tracking-wider py-1 px-2 hover:bg-gym-accent/10 rounded transition-colors"
              >
                Saltar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reps Input Modal Overlay */}
      <AnimatePresence>
        {activeSetModal && (
          <div className="absolute inset-0 bg-gym-card/95 backdrop-blur-sm z-20 flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={(e) => { e.stopPropagation(); setActiveSetModal(null); }}>
            <div className="w-full max-w-[200px] bg-gym-dark border border-gym-border rounded-xl p-4 shadow-2xl space-y-3" onClick={(e) => e.stopPropagation()}>
              <p className="text-xs text-center text-gym-text-secondary uppercase font-bold tracking-wider">
                Reps Serie {activeSetModal.setIndex + 1}
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => setActiveSetModal(prev => prev ? { ...prev, currentReps: Math.max(4, prev.currentReps - 1) } : null)}
                  className="w-8 h-8 rounded-full bg-gym-card border border-gym-border flex items-center justify-center text-white active:scale-90"
                >
                  -
                </button>
                <span className="text-2xl font-black text-gym-accent w-12 text-center tabular-nums">
                  {activeSetModal.currentReps}
                </span>
                <button
                  onClick={() => {
                    const maxReps = getTargetReps(exercise.reps);
                    setActiveSetModal(prev => prev ? { ...prev, currentReps: Math.min(maxReps, prev.currentReps + 1) } : null);
                  }}
                  className="w-8 h-8 rounded-full bg-gym-card border border-gym-border flex items-center justify-center text-white active:scale-90"
                >
                  +
                </button>
              </div>
              <button
                onClick={confirmSetReps}
                disabled={isConfirmingSet}
                className="w-full bg-gym-accent text-black font-bold py-2 rounded-lg text-xs uppercase tracking-wide active:scale-95 transition-transform disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isConfirmingSet ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    <span>Guardando...</span>
                  </>
                ) : (
                  'Confirmar'
                )}
              </button>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Actions Footer */}
      {(onShowInfo || onShowStats) && (
        <div className="flex justify-end gap-3 mt-2 pt-2 border-t border-gym-border/30">
          {onShowInfo && (
            <button onClick={(e) => { e.stopPropagation(); onShowInfo(); }} className="text-gym-text-secondary hover:text-white p-1">
              <Info className="w-4 h-4" />
            </button>
          )}
          {onShowStats && (
            <button onClick={(e) => { e.stopPropagation(); onShowStats(); }} className="text-gym-text-secondary hover:text-white p-1">
              <BarChart2 className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </MobileCard>
  );
};
