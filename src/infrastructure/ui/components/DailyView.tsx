import { WorkoutDay } from '../../../domain/entities/WorkoutDay';
import { ExerciseCard } from './ExerciseCard';
import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';
import { RoutineTracking } from '../../../domain/entities/ExerciseTracking';
import { RoutineService } from '../../../application/services/RoutineService';

import { WeightSuggestionService } from '../../../application/services/WeightSuggestionService';
import { WeightStatsService } from '../../../application/services/WeightStatsService';

interface DailyViewProps {
  day: WorkoutDay;
  routine: WeeklyRoutine;
  tracking: RoutineTracking | null;
  routineService: RoutineService;
  onBack: () => void;

  onToggleExercise: (dayNumber: number, exerciseIndex: number) => void;
  onWeightChange: (dayNumber: number, exerciseIndex: number, weight: number | undefined) => void;
  onShowExerciseInfo: (exerciseName: string) => void;
  onShowExerciseStats: (exerciseName: string) => void;
  onToggleSet: (dayNumber: number, exerciseIndex: number, setIndex: number, reps?: number) => void;
}

export const DailyView = ({
  day,
  routine,
  tracking,
  routineService,
  onBack,

  onToggleExercise,
  onWeightChange,
  onShowExerciseInfo,
  onShowExerciseStats,
  onToggleSet
}: DailyViewProps) => {
  const weightStatsService = new WeightStatsService();
  const weightSuggestionService = new WeightSuggestionService();



  const progress = routineService.getDayProgress(routine, tracking, day.dayNumber);
  const isFullyCompleted = routineService.isDayFullyCompleted(routine, tracking, day.dayNumber);

  return (
    <div className="w-full pb-20">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-gym-card border border-gym-border text-gym-text-secondary active:scale-90 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <span className="text-[10px] text-gym-accent font-bold tracking-widest uppercase">DIA {day.dayNumber}</span>
          <h1 className="text-xl font-black text-white italic truncate">{day.name}</h1>
        </div>
      </div>

      <div className={`p-3 rounded-2xl mb-5 bg-gradient-to-br transition-all duration-500 border ${isFullyCompleted ? 'from-gym-accent/20 to-gym-accent-secondary/10 border-gym-accent' : 'from-gym-card to-gym-card/50 border-gym-border'}`}>
        <div className="flex justify-between items-end mb-1.5">
          <div>
            <p className="text-[10px] text-gym-text-secondary font-medium uppercase tracking-wide mb-0.5">Enfoque Principal</p>
            <p className="text-xs text-white font-medium">{day.focus}</p>
          </div>
          {progress.percentage > 0 && (
            <div className="text-right">
              <span className="text-xl font-black text-gym-accent">{progress.percentage}%</span>
            </div>
          )}
        </div>
        {progress.total > 0 && (
          <div className="w-full bg-gym-dark/50 rounded-full h-1.5 overflow-hidden">
            <div
              className="h-full bg-gym-accent transition-all duration-500"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        )}
      </div>

      {/* Exercises List */}
      <div className="space-y-3 mb-8">
        {day.exercises.map((exercise, index) => {
          const completed = routineService.isExerciseCompleted(tracking, day.dayNumber, index);
          // Weight comes from routine, not tracking
          const weight = exercise.defaultWeight;
          const completedSets = routineService.getCompletedSets(tracking, day.dayNumber, index, exercise.sets);
          const repsPerSet = routineService.getRepsPerSet(tracking, day.dayNumber, index);

          // Calculate suggestion
          const stats = weightStatsService.getExerciseStats(routine, tracking, exercise.name);
          const suggestion = stats ? weightSuggestionService.suggestWeight(stats.entries) : null;

          return (
            <ExerciseCard
              key={`${day.dayNumber}-${index}-${exercise.name}`}
              exercise={exercise}
              completed={completed}
              weight={weight}
              suggestedWeight={suggestion}
              completedSets={completedSets}
              repsPerSet={repsPerSet}
              onToggleComplete={() => {
                onToggleExercise(day.dayNumber, index);
              }}
              onWeightChange={(newWeight) => {
                onWeightChange(day.dayNumber, index, newWeight);
              }}
              onShowInfo={() => {
                onShowExerciseInfo(exercise.name);
              }}
              onShowStats={() => {
                onShowExerciseStats(exercise.name);
              }}
              onToggleSet={(setIndex, reps) => {
                onToggleSet(day.dayNumber, index, setIndex, reps);
              }}
            />
          );
        })}
      </div>


    </div>
  );
};
