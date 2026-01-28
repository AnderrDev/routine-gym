import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';
import { DayCard } from './DayCard';
import { useDependencies } from '../../../application/DependencyContext';
import { WorkoutSession } from '../../../domain/entities/WorkoutSession';

interface WeeklyViewProps {
  routine: WeeklyRoutine;
  weekSessions: WorkoutSession[];
  onDayClick: (dayNumber: number) => void;
}

export const WeeklyView = ({ routine, weekSessions, onDayClick }: WeeklyViewProps) => {
  const { routineService } = useDependencies();
  const currentDayNumber = routineService.getCurrentDayNumber();

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-white mb-1">Tu Semana</h2>
        <p className="text-xs text-gym-text-secondary">Selecciona un día para ver los detalles</p>
      </div>

      {routine.days.map((day) => {
        const session = weekSessions.find(s => s.workoutDayId === day.id);
        const total = day.exercises.length;
        // Count exercises that have at least one completed set (or use logic matching DayCard intent)
        const completedCount = session
          ? session.exercises.filter(e => e.sets.some(s => s.isCompleted)).length
          : 0;

        const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

        const progress = {
          completed: completedCount,
          total: total,
          percentage: percentage
        };

        return (
          <DayCard
            key={day.dayNumber}
            day={day}
            isCurrentDay={day.dayNumber === currentDayNumber}
            onClick={() => onDayClick(day.dayNumber)}
            progress={progress}
          />
        );
      })}
    </div>
  );
};

