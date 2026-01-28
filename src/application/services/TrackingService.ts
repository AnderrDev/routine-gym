import { TrackingRepository } from '../../domain/ports/TrackingRepository';
import { WorkoutSession, SetLog } from '../../domain/entities/WorkoutSession';
import { v4 as uuidv4 } from 'uuid';
import { RoutineTracking } from '../../domain/entities/ExerciseTracking';
import { WeeklyRoutine } from '../../domain/entities/WeeklyRoutine';

export class TrackingService {
    constructor(private repository: TrackingRepository) { }

    async startSession(dayId: string, dayName: string): Promise<WorkoutSession> {
        const now = new Date();

        // Initialize empty session
        const newSession: WorkoutSession = {
            id: uuidv4(),
            date: now,
            workoutDayId: dayId, // nullable logic handled in Repo/DB
            workoutDayNameSnapshot: dayName,
            exercises: []
        };

        await this.repository.saveSession(newSession);
        return newSession;
    }

    async getSession(sessionId: string): Promise<WorkoutSession | null> {
        return this.repository.getSessionById(sessionId);
    }

    async logSet(
        session: WorkoutSession,
        exerciseId: string,
        exerciseName: string,
        setLog: SetLog
    ): Promise<WorkoutSession> {
        let sessionExercise = session.exercises.find(e => e.exerciseId === exerciseId);

        if (!sessionExercise) {
            sessionExercise = {
                id: uuidv4(),
                exerciseId: exerciseId,
                exerciseNameSnapshot: exerciseName,
                order: session.exercises.length,
                sets: []
            };
            session.exercises.push(sessionExercise);
        }

        // Update or Add Set
        const existingSetIndex = sessionExercise.sets.findIndex(s => s.setNumber === setLog.setNumber);
        if (existingSetIndex >= 0) {
            sessionExercise.sets[existingSetIndex] = setLog;
        } else {
            sessionExercise.sets.push(setLog);
        }

        // Sort sets just in case
        sessionExercise.sets.sort((a, b) => a.setNumber - b.setNumber);

        await this.repository.saveSession(session);
        return session;
    }

    async deleteSet(
        session: WorkoutSession,
        exerciseId: string,
        setNumber: number
    ): Promise<WorkoutSession> {
        const sessionExercise = session.exercises.find(e => e.exerciseId === exerciseId);
        if (!sessionExercise) return session;

        const setIndex = sessionExercise.sets.findIndex(s => s.setNumber === setNumber);
        if (setIndex >= 0) {
            sessionExercise.sets.splice(setIndex, 1);

            // If no sets remaining, we could optionally remove the exercise, 
            // but keeping it preserves the exercise "started" state or notes if any.
            // For now, let's keep the exercise.

            await this.repository.saveSession(session);
        }
        return session;
    }

    async toggleExerciseCompletion(
        session: WorkoutSession,
        exerciseId: string,
        exerciseName: string,
        targetSets: number,
        defaultWeight: number = 0,
        defaultReps: number = 0
    ): Promise<WorkoutSession> {
        let sessionExercise = session.exercises.find(e => e.exerciseId === exerciseId);
        const isCompleted = this.isExerciseCompleted(session, exerciseId, targetSets);

        if (isCompleted) {
            // If already fully completed, we toggle OFF (remove all sets)
            if (sessionExercise) {
                sessionExercise.sets = [];
            }
        } else {
            // If not completed (or partially), we toggle ON (complete all sets)
            if (!sessionExercise) {
                sessionExercise = {
                    id: uuidv4(),
                    exerciseId: exerciseId,
                    exerciseNameSnapshot: exerciseName,
                    order: session.exercises.length,
                    sets: []
                };
                session.exercises.push(sessionExercise);
            }

            for (let i = 1; i <= targetSets; i++) {
                const existingSet = sessionExercise.sets.find(s => s.setNumber === i);
                if (existingSet) {
                    // Update existing set to be completed if it wasn't
                    if (!existingSet.isCompleted) {
                        existingSet.isCompleted = true;
                        // Only set defaults if values are missing/zero
                        if (!existingSet.reps) existingSet.reps = defaultReps;
                        if (!existingSet.weight) existingSet.weight = defaultWeight;
                    }
                } else {
                    // Create new completed set
                    sessionExercise.sets.push({
                        id: uuidv4(),
                        setNumber: i,
                        weight: defaultWeight,
                        reps: defaultReps,
                        isCompleted: true
                    });
                }
            }
            sessionExercise.sets.sort((a, b) => a.setNumber - b.setNumber);
        }

        await this.repository.saveSession(session);
        return session;
    }

    async getHistory(): Promise<WorkoutSession[]> {
        // For now, return all sessions. In real app, might paginate.
        // Dexie repo needs a getAll or we use getSessionsByDateRange with wide range
        const start = new Date(0);
        const end = new Date();
        return this.repository.getSessionsByDateRange(start, end);
    }

    async getSessionsByDateRange(start: Date, end: Date): Promise<WorkoutSession[]> {
        return this.repository.getSessionsByDateRange(start, end);
    }

    // --- UI Helpers ---

    findSessionForDay(sessions: WorkoutSession[], dayId: string, date: Date): WorkoutSession | undefined {
        // Find session that matches the routine day ID and the specific date (ignoring time)
        return sessions.find(s =>
            s.workoutDayId === dayId &&
            new Date(s.date).toDateString() === date.toDateString()
        );
    }

    calculateDayProgress(session: WorkoutSession | undefined, totalExercises: number): number {
        if (!session) return 0;
        // Simple logic: count exercises with at least one completed set
        const startedExercises = session.exercises.filter(e => e.sets.some(s => s.isCompleted)).length;
        if (totalExercises === 0) return 0;
        return Math.round((startedExercises / totalExercises) * 100);
    }

    isExerciseCompleted(session: WorkoutSession | undefined, exerciseId: string, targetSets: number): boolean {
        if (!session) return false;
        const ex = session.exercises.find(e => e.exerciseId === exerciseId);
        if (!ex) return false;
        const completedSets = ex.sets.filter(s => s.isCompleted).length;
        return completedSets >= targetSets;
    }

    getCompletedSets(session: WorkoutSession | undefined, exerciseId: string): number {
        if (!session) return 0;
        const ex = session.exercises.find(e => e.exerciseId === exerciseId);
        return ex ? ex.sets.filter(s => s.isCompleted).length : 0;
    }

    getSetCompletionStatus(session: WorkoutSession | undefined, exerciseId: string, setsCount: number): boolean[] {
        if (!session) return new Array(setsCount).fill(false);
        const ex = session.exercises.find(e => e.exerciseId === exerciseId);
        if (!ex) return new Array(setsCount).fill(false);

        // Map based on setNumber (1-based) to array index (0-based)
        const status = new Array(setsCount).fill(false);
        ex.sets.forEach(s => {
            if (s.setNumber > 0 && s.setNumber <= setsCount) {
                status[s.setNumber - 1] = s.isCompleted;
            }
        });
        return status;
    }

    async getRoutineTracking(routine: WeeklyRoutine): Promise<RoutineTracking> {
        const sessions = await this.getHistory();
        // Sort sessions by date descending for newer-first history
        sessions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        const daysTracking: any[] = [];

        for (const day of routine.days) {
            const exercisesTracking: any[] = [];

            for (let i = 0; i < day.exercises.length; i++) {
                const exercise = day.exercises[i];
                const exerciseId = exercise.id;

                // Collect history for this exercise
                const historyEntries: any[] = [];

                for (const session of sessions) {
                    if (session.workoutDayId !== day.id) continue;

                    const sessionExercise = session.exercises.find(e => e.exerciseId === exerciseId);
                    if (sessionExercise) {
                        const validSets = sessionExercise.sets.filter(s => s.isCompleted);
                        if (validSets.length > 0) {
                            const maxWeight = Math.max(...validSets.map(s => s.weight));
                            const repsPerSet = sessionExercise.sets.map(s => s.reps);

                            historyEntries.push({
                                weight: maxWeight,
                                date: session.date,
                                dayNumber: day.dayNumber,
                                completed: sessionExercise.sets.length >= exercise.sets && validSets.length >= exercise.sets,
                                repsPerSet: repsPerSet,
                                targetReps: exercise.reps
                            });
                        }
                    }
                }

                exercisesTracking.push({
                    dayNumber: day.dayNumber,
                    exerciseIndex: i,
                    completed: false,
                    weightHistory: historyEntries
                });
            }

            daysTracking.push({
                dayNumber: day.dayNumber,
                exercises: exercisesTracking
            });
        }

        return {
            days: daysTracking
        };
    }
}
