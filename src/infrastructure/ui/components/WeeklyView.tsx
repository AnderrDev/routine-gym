import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';
import { DayCard } from './DayCard';
import { RoutineService } from '../../../application/services/RoutineService';
import { RoutineTracking } from '../../../domain/entities/ExerciseTracking';

interface WeeklyViewProps {
  routine: WeeklyRoutine;
  tracking: RoutineTracking | null;
  onDayClick: (dayNumber: number) => void;
  routineService: RoutineService;
}

export const WeeklyView = ({ routine, tracking, onDayClick, routineService }: WeeklyViewProps) => {
  const currentDayNumber = routineService.getCurrentDayNumber();

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-white mb-1">Tu Semana</h2>
        <p className="text-xs text-gym-text-secondary">Selecciona un día para ver los detalles</p>
      </div>

      {routine.days.map((day) => {
        const progress = routineService.getDayProgress(routine, tracking, day.dayNumber);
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

