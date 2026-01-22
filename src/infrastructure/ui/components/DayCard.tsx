import { MobileCard } from './MobileCard';
import { ChevronRight, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';
import { WorkoutDay } from '../../../domain/entities/WorkoutDay';

interface DayCardProps {
  day: WorkoutDay;
  isCurrentDay: boolean;
  onClick: () => void;
  progress?: { completed: number; total: number; percentage: number };
}

export const DayCard = ({ day, isCurrentDay, onClick, progress }: DayCardProps) => {
  const isCompleted = progress && progress.percentage === 100;

  return (
    <MobileCard
      onClick={onClick}
      className={clsx(
        "relative overflow-hidden transition-all duration-300",
        isCurrentDay ? "border-gym-accent/50 bg-gym-accent/5" : "hover:border-gym-border/80"
      )}
    >
      {isCurrentDay && (
        <div className="absolute top-0 right-0 px-2 py-0.5 bg-gym-accent text-white text-[9px] font-bold rounded-bl-lg z-10">
          HOY
        </div>
      )}

      <div className="flex items-center gap-3">
        {/* Status indicator / Icon */}
        <div className={clsx(
          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border",
          isCompleted
            ? "bg-gym-accent text-white border-gym-accent"
            : isCurrentDay
              ? "bg-gym-accent/20 text-gym-accent border-gym-accent/30"
              : "bg-gym-dark/50 text-gym-text-secondary border-gym-border"
        )}>
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : (
            <span className="text-base font-black">{day.dayNumber}</span>
          )}
        </div>

        <div className="flex-1 min-w-0 py-0.5">
          <div className="flex justify-between items-start">
            <h3 className={clsx(
              "font-bold text-sm truncate pr-2",
              isCurrentDay ? "text-white" : "text-gym-text"
            )}>
              {day.name}
            </h3>
          </div>
          <p className="text-[10px] text-gym-text-secondary truncate mt-0.5">
            {day.focus}
          </p>

          <div className="flex items-center gap-2 mt-1.5 text-[9px] text-gym-text-secondary font-medium uppercase tracking-wider">
            <span>{day.exercises.length} Ejercicios</span>
            {progress && progress.total > 0 && (
              <span className={isCompleted ? "text-gym-accent" : ""}>
                {progress.completed}/{progress.total} Completado
              </span>
            )}
          </div>
        </div>

        <ChevronRight className="w-4 h-4 text-gym-border shrink-0" />
      </div>

      {/* Progress Bar Background */}
      {progress && progress.total > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gym-dark/30">
          <div
            className="h-full bg-gym-accent transition-all duration-500"
            style={{ width: `${progress.percentage}%` }}
          />
        </div>
      )}
    </MobileCard>
  );
};
