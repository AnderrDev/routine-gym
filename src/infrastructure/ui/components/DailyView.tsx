import { WorkoutDay } from '../../../domain/entities/WorkoutDay';
import { ExerciseCard } from './ExerciseCard';
import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';
import { RoutineService } from '../../../application/services/RoutineService';
import { TrackingService } from '../../../application/services/TrackingService';
import { WorkoutSession } from '../../../domain/entities/WorkoutSession';

import { v4 as uuidv4 } from 'uuid';

interface DailyViewProps {
  day: WorkoutDay;
  routine: WeeklyRoutine;
  weekSessions: WorkoutSession[];
  trackingService: TrackingService;
  routineService: RoutineService;
  currentDate: Date;
  onBack: () => void;
  onSessionUpdate: () => void;

  onWeightChange: (dayNumber: number, exerciseIndex: number, weight: number | undefined) => void;
  onShowExerciseInfo: (exerciseName: string) => void;
  onShowExerciseStats: (exerciseName: string) => void;
}

import { SetUpdateModal } from './SetUpdateModal';
import { useState } from 'react';

// ... (existing helper function if any)

export const DailyView = ({
  day,
  weekSessions,
  trackingService,
  onBack,
  onSessionUpdate,
  onWeightChange,
  onShowExerciseInfo,
  onShowExerciseStats,
}: DailyViewProps) => {
  const [activeEditingSet, setActiveEditingSet] = useState<{
    exerciseIndex: number;
    exerciseName: string;
    setIndex: number; // 0-based
    setNumber: number; // 1-based (for display)
    currentReps: number;
    currentWeight: number;
  } | null>(null);
  // const weightStatsService = new WeightStatsService();
  // const weightSuggestionService = new WeightSuggestionService();

  // Find session for this day (from the weekSessions passed down)
  // We match by workoutDayId and ensure it's the correct date we are viewing
  // Note: weekSessions should contain sessions for the current week context
  // If we are viewing a specific day, we assume currentDate matches that day or we find the session for that day number

  // Logic: The 'day' object has 'dayNumber'. We need to find the specific Date that corresponds to this day number in the current week.
  // This logic was previously in HomePage (getStartOfWeek). We might need to receive the target date for this specific day.
  // Actually, 'currentDate' in HomePage is the "selected date" for daily view? No, it's the anchor for the week.

  // Let's assume we want to track for "Today" if the day matches today's index, or allow tracking for past/future.
  // For simplicity, let's find a session in 'weekSessions' that matches 'day.id'.
  // But a user might have multiple sessions for the same day ID in history.
  // 'weekSessions' is filtered by date range in HomePage, so it's safe to just look for dayId.
  const session = weekSessions.find(s => s.workoutDayId === day.id);

  // Helper Wrappers using TrackingService
  const isFullyCompleted = false; // TODO: Implement in TrackingService if needed, or remove notion of "Fully Completed" UI
  const progress = {
    percentage: trackingService.calculateDayProgress(session, day.exercises.length),
    total: day.exercises.length
  };

  const handleToggleSet = async (exerciseIndex: number, setIndex: number, reps?: number, weight?: number) => {
    // 1. Ensure Session Exists
    let currentSession = session;
    if (!currentSession) {
      if (!day.id) throw new Error("Day ID is missing");
      currentSession = await trackingService.startSession(day.id, day.name);
    }

    // 2. Log Set
    const ex = day.exercises[exerciseIndex];
    const exerciseId = ex.id || 'unknown-id';

    // Find existing set ID if possible to preserve it
    let setId = uuidv4();
    const existingSessionExercise = currentSession.exercises.find(e => e.exerciseId === exerciseId);
    if (existingSessionExercise) {
      const existingSet = existingSessionExercise.sets.find(s => s.setNumber === setIndex + 1);
      if (existingSet) {
        setId = existingSet.id;
        // If we are toggling a specific set that is already completed, we assume the intent is to UN-toggle (remove) it.
        // However, we also support updating weight/reps.
        // The UI calls handleToggleSet when "Saving" from valid input (which means we want to overwrite/update),
        // OR when clicking the bubble directly (which might mean toggle off).

        // To distinguish:
        // - If reps/weight are provided (from Modal confirm), we intend to UPDATE/SAVE.
        // - If no optional params are explicit (legacy toggle), check current state.
        // Actually, the new UI always passes params from the modal.
        // But we also have `handleSetClick` in ExerciseCard which might call `onToggleSet(index)` without args if it's already completed?

        // Let's look at ExerciseCard logic:
        // "if (isCompleted) { onToggleSet(setIndex); return; }" -> Called with NO args.
        // "confirmSetReps" -> passes args.

        // So: If reps/weight are UNDEFINED, and set exists -> DELETE.
        if (reps === undefined && weight === undefined) {
          await trackingService.deleteSet(currentSession, exerciseId, setIndex + 1);
          onSessionUpdate();
          return;
        }
      }
    }

    await trackingService.logSet(
      currentSession,
      exerciseId,
      ex.name,
      {
        id: setId,
        setNumber: setIndex + 1,
        weight: weight !== undefined ? weight : (ex.defaultWeight || 0),
        reps: reps || 0,
        isCompleted: true
      }
    );

    onSessionUpdate();
  };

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
          // Weight comes from routine, not tracking
          const weight = exercise.defaultWeight;

          // Use tracking service helpers for status
          // In real implementation, these helpers might need exercise ID
          const completed = trackingService.isExerciseCompleted(session, exercise.id || '', exercise.sets);
          // const completedSetsCount = trackingService.getCompletedSets(session, exercise.id || '');
          const completedSets = trackingService.getSetCompletionStatus(session, exercise.id || '', exercise.sets);
          const repsPerSet = new Array(exercise.sets).fill(0); // Placeholder - TODO: get real reps from session

          // Calculate suggestion
          // const stats = weightStatsService.getExerciseStats(routine, tracking, exercise.name);
          // const suggestion = stats ? weightSuggestionService.suggestWeight(stats.entries) : null;
          const suggestion = null;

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
                // onToggleExercise(day.dayNumber, index); 
                // Legacy quick toggle, maybe map to "fill all sets"?
                console.log("Toggle exercise not implemented yet");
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
              onToggleSet={(setIndex, reps, weight) => {
                handleToggleSet(index, setIndex, reps, weight);
              }}
              onRequestEdit={(setIndex, currentReps, currentWeight) => {
                setActiveEditingSet({
                  exerciseIndex: index,
                  exerciseName: exercise.name,
                  setIndex: setIndex,
                  setNumber: setIndex + 1,
                  currentReps: currentReps,
                  currentWeight: currentWeight
                });
              }}
            />
          );
        })}
      </div>

      <SetUpdateModal
        isOpen={!!activeEditingSet}
        exerciseName={activeEditingSet?.exerciseName || ''}
        setNumber={activeEditingSet?.setNumber || 0}
        initialReps={activeEditingSet?.currentReps || 0}
        initialWeight={activeEditingSet?.currentWeight || 0}
        onConfirm={async (reps, weight) => {
          if (activeEditingSet) {
            await handleToggleSet(activeEditingSet.exerciseIndex, activeEditingSet.setIndex, reps, weight);
            setActiveEditingSet(null);
          }
        }}
        onCancel={() => setActiveEditingSet(null)}
      />
    </div>
  );
};
