import { useState, useEffect, useRef } from 'react';
import { Exercise } from '../../../domain/entities/Exercise';
import { MobileCard } from './MobileCard';
import { Check, Clock, Info, BarChart2 } from 'lucide-react';
import { clsx } from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  completed?: boolean;
  weight?: number;
  completedSets?: boolean[];
  onToggleComplete?: () => void;
  onWeightChange?: (weight: number | undefined) => void;
  onShowInfo?: () => void;
  onShowStats?: () => void;
  onToggleSet?: (setIndex: number) => void;
}

// Calcular tiempo de recuperación basado en las reps
const getRestTime = (reps: string): number => {
  // Extraer números del string de reps (ej: "6-8" -> 6, "12-15" -> 12)
  const match = reps.match(/\d+/);
  const repCount = match ? parseInt(match[0]) : 10;

  if (repCount <= 8) {
    return 90; // Ejercicios pesados: 90 segundos
  } else if (repCount <= 12) {
    return 60; // Ejercicios moderados: 60 segundos
  } else {
    return 45; // Ejercicios ligeros: 45 segundos
  }
};

// Función para notificar cuando el timer termine
const notifyTimerComplete = (exerciseName: string, setIndex: number) => {
  if ('vibrate' in navigator) {
    navigator.vibrate([200, 100, 200, 100, 200]);
  }

  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  } catch (error) {
    console.log('Audio no disponible');
  }

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification('¡Descanso completado!', {
      body: `${exerciseName} - Serie ${setIndex + 1}`,
      icon: '/favicon.ico',
      tag: 'rest-timer',
      requireInteraction: false,
    });
  }
};

export const ExerciseCard = ({
  exercise,
  index,
  completed = false,
  weight,
  completedSets,
  onToggleComplete,
  onWeightChange,
  onShowInfo,
  onShowStats,
  onToggleSet
}: ExerciseCardProps) => {
  const [isEditingWeight, setIsEditingWeight] = useState(false);
  const [weightInput, setWeightInput] = useState(weight?.toString() || '');
  const [activeTimer, setActiveTimer] = useState<{ setIndex: number; timeLeft: number } | null>(null);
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
          const restTime = getRestTime(exercise.reps);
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
          </div>

          {/* Set Bubbles */}
          {onToggleSet && exercise.sets > 0 && !exercise.isFinisher && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {Array.from({ length: exercise.sets }, (_, i) => {
                const isSetCompleted = completedSets?.[i] || false;
                return (
                  <button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); onToggleSet(i); }}
                    className={clsx(
                      "w-7 h-7 rounded-md text-[10px] font-bold flex items-center justify-center transition-all duration-200 border",
                      isSetCompleted
                        ? "bg-gym-accent text-white border-gym-accent"
                        : "bg-gym-dark/50 text-gym-text-secondary border-gym-border hover:border-gym-accent/50"
                    )}
                  >
                    {i + 1}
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
