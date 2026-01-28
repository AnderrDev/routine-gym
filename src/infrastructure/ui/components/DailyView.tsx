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
import { useState, useEffect } from 'react';
import { getTargetReps } from '../utils/timerUtils';
import { WeightStatsService } from '../../../application/services/WeightStatsService';
import { WeightSuggestionService } from '../../../application/services/WeightSuggestionService';

export const DailyView = ({
  day,
  routine,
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
    isWholeExercise?: boolean;
  } | null>(null);

  const [activeWeightEdit, setActiveWeightEdit] = useState<{
    exerciseIndex: number;
    exerciseName: string;
    currentWeight: number;
    dayNumber: number;
  } | null>(null);

  const [suggestions, setSuggestions] = useState<Record<string, any>>({});

  useEffect(() => {
    const loadSuggestions = async () => {
      if (!routine || !day) return;
      try {
        const routineTracking = await trackingService.getRoutineTracking(routine);
        const statsService = new WeightStatsService();
        const suggestionService = new WeightSuggestionService();

        const newSuggestions: Record<string, any> = {};

        day.exercises.forEach((ex) => {
          const stats = statsService.getExerciseStats(routine, routineTracking, ex.name);
          if (stats && stats.entries.length > 0) {
            const suggestion = suggestionService.suggestWeight(stats.entries);
            if (suggestion) {
              newSuggestions[ex.name] = suggestion;
            }
          }
        });
        setSuggestions(newSuggestions);
      } catch (e) {
        console.error("Error loading suggestions", e);
      }
    };
    loadSuggestions();
  }, [routine, day, trackingService, weekSessions]);

  const session = weekSessions.find(s => s.workoutDayId === day.id);

  const isFullyCompleted = false;
  const progress = {
    percentage: trackingService.calculateDayProgress(session, day.exercises.length),
    total: day.exercises.length
  };

  const handleToggleSet = async (exerciseIndex: number, setIndex: number, reps?: number, weight?: number) => {
    let currentSession = session;
    if (!currentSession) {
      if (!day.id) throw new Error("Day ID is missing");
      currentSession = await trackingService.startSession(day.id, day.name);
    }

    const ex = day.exercises[exerciseIndex];
    const exerciseId = ex.id || 'unknown-id';

    let setId = uuidv4();
    const existingSessionExercise = currentSession.exercises.find(e => e.exerciseId === exerciseId);
    if (existingSessionExercise) {
      const existingSet = existingSessionExercise.sets.find(s => s.setNumber === setIndex + 1);
      if (existingSet) {
        setId = existingSet.id;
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

      <div className="space-y-3 mb-8">

        {day.exercises.map((exercise, index) => {
          // Find the corresponding exercise execution in the session
          const sessionExercise = session?.exercises.find(e => e.exerciseId === exercise.id || e.exerciseNameSnapshot === exercise.name);

          // Determine the weight to display:
          // 1. If we have a session with sets, use the weight from the first set (historical accuracy)
          // 2. Fallback to current routine default weight
          let weight = exercise.defaultWeight;
          if (sessionExercise && sessionExercise.sets && sessionExercise.sets.length > 0) {
            weight = sessionExercise.sets[0].weight;
          }
          const completed = trackingService.isExerciseCompleted(session, exercise.id || '', exercise.sets);
          const completedSets = trackingService.getSetCompletionStatus(session, exercise.id || '', exercise.sets);

          // Extract reps and weights per set from session
          const repsPerSet = new Array(exercise.sets).fill(0);
          const weightsPerSet = new Array(exercise.sets).fill(undefined);

          if (sessionExercise && sessionExercise.sets) {
            sessionExercise.sets.forEach((set) => {
              const setIndex = set.setNumber - 1;
              if (setIndex >= 0 && setIndex < exercise.sets) {
                repsPerSet[setIndex] = set.reps;
                weightsPerSet[setIndex] = set.weight;
              }
            });
          }

          const suggestion = suggestions[exercise.name] || null;


          return (
            <ExerciseCard
              key={`${day.dayNumber}-${index}-${exercise.name}`}
              exercise={exercise}
              completed={completed}
              weight={weight}
              suggestedWeight={suggestion}
              completedSets={completedSets}
              repsPerSet={repsPerSet}
              weightsPerSet={weightsPerSet}
              onToggleComplete={() => {
                if (completed) {
                  if (!session && !day.id) return;
                  const currentSession = session;
                  if (currentSession) {
                    trackingService.toggleExerciseCompletion(
                      currentSession,
                      exercise.id || '',
                      exercise.name,
                      exercise.sets,
                      0, 0
                    ).then(() => onSessionUpdate());
                  }
                } else {
                  setActiveEditingSet({
                    exerciseIndex: index,
                    exerciseName: exercise.name,
                    setIndex: -1,
                    setNumber: 0,
                    currentReps: getTargetReps(exercise.reps), // Default to target reps
                    currentWeight: exercise.defaultWeight || 0,
                    isWholeExercise: true
                  });
                }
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
              onRequestWeightEdit={(currentWeight) => {
                setActiveWeightEdit({
                  exerciseIndex: index,
                  exerciseName: exercise.name,
                  currentWeight: currentWeight,
                  dayNumber: day.dayNumber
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
        mode={activeEditingSet?.isWholeExercise ? 'all' : 'single'}
        onConfirm={async (reps, weight) => {
          if (activeEditingSet) {
            if (activeEditingSet.isWholeExercise) {
              let currentSession = session;
              if (!currentSession) {
                if (!day.id) return;
                currentSession = await trackingService.startSession(day.id, day.name);
              }
              const ex = day.exercises[activeEditingSet.exerciseIndex];
              await trackingService.toggleExerciseCompletion(
                currentSession,
                ex.id || '',
                ex.name,
                ex.sets,
                weight,
                reps
              );
              onSessionUpdate();
            } else {
              await handleToggleSet(activeEditingSet.exerciseIndex, activeEditingSet.setIndex, reps, weight);
            }
            setActiveEditingSet(null);
          }
        }}
        onCancel={() => setActiveEditingSet(null)}
      />

      {/* Modal for Weight Only */}
      <SetUpdateModal
        isOpen={!!activeWeightEdit}
        exerciseName={activeWeightEdit?.exerciseName || ''}
        setNumber={0} // Not used in weight mode
        initialReps={0} // Not used in weight mode
        initialWeight={activeWeightEdit?.currentWeight || 0}
        mode="single"
        showReps={false}
        onConfirm={async (_, weight) => {
          if (activeWeightEdit) {
            await onWeightChange(activeWeightEdit.dayNumber, activeWeightEdit.exerciseIndex, weight);
            setActiveWeightEdit(null);
          }
        }}
        onCancel={() => setActiveWeightEdit(null)}
      />
    </div>
  );
};
