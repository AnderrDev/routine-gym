import { TrackingRepository } from '../../domain/ports/TrackingRepository';
import { WorkoutSession, SetLog } from '../../domain/entities/WorkoutSession';
import { v4 as uuidv4 } from 'uuid';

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
}
