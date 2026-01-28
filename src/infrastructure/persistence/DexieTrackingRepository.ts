import { TrackingRepository } from '../../domain/ports/TrackingRepository';
import { WorkoutSession } from '../../domain/entities/WorkoutSession';
import { db } from './db/db';
import { v4 as uuidv4 } from 'uuid';

export class DexieTrackingRepository implements TrackingRepository {
    async saveSession(session: WorkoutSession): Promise<void> {
        const sessionId = session.id || uuidv4();
        const now = new Date().toISOString();

        // 1. Guardar/Actualizar la Session
        await db.workoutSessions.put({
            id: sessionId,
            date: session.date.toISOString(),
            workoutDayId: session.workoutDayId,
            workoutDayNameSnapshot: session.workoutDayNameSnapshot || 'Día Personalizado',
            startTime: now, // Simplificación
            createdAt: now,
            updatedAt: now,
        });

        // 2. Guardar SessionExercises (Ejercicios de la sesión)
        // Borramos previos para evitar duplicados en update (estrategia simple)

        // Simplificación: solo inserts nuevos o updates, por ahora asumimos reconstrucción limpia
        // Pero CUIDADO: si borramos sessionExercises, borramos sus setLogs por cascada manual si no tenemos cuidado.
        // En Dexie relacional manual, mejor hacemos upsert uno por uno.

        for (const exercise of session.exercises) {
            await db.sessionExercises.put({
                id: exercise.id,
                workoutSessionId: sessionId,
                exerciseId: exercise.exerciseId,
                exerciseNameSnapshot: exercise.exerciseNameSnapshot,
                order: exercise.order,
                notes: exercise.notes,
                createdAt: now,
                updatedAt: now
            });

            // 3. Guardar SetLogs
            // Primero borramos los logs existentes para este ejercicio para soportar borrado lógico (untoggle)
            await db.setLogs.where('sessionExerciseId').equals(exercise.id).delete();

            for (const set of exercise.sets) {
                await db.setLogs.put({
                    id: set.id,
                    sessionExerciseId: exercise.id,
                    setNumber: set.setNumber,
                    weight: set.weight,
                    reps: set.reps,
                    rpe: set.rpe,
                    isCompleted: set.isCompleted,
                    createdAt: now,
                    updatedAt: now
                });
            }
        }
    }

    async getSessionById(sessionId: string): Promise<WorkoutSession | null> {
        const sessionEntity = await db.workoutSessions.get(sessionId);
        if (!sessionEntity) return null;

        const sessionExercisesEntities = await db.sessionExercises
            .where('workoutSessionId')
            .equals(sessionId)
            .sortBy('order');

        const exercises = [];

        for (const sessEx of sessionExercisesEntities) {
            const logsEntities = await db.setLogs
                .where('sessionExerciseId')
                .equals(sessEx.id)
                .sortBy('setNumber');

            exercises.push({
                id: sessEx.id,
                exerciseId: sessEx.exerciseId,
                exerciseNameSnapshot: sessEx.exerciseNameSnapshot,
                order: sessEx.order,
                notes: sessEx.notes,
                sets: logsEntities.map(log => ({
                    id: log.id,
                    setNumber: log.setNumber,
                    weight: log.weight,
                    reps: log.reps,
                    rpe: log.rpe,
                    isCompleted: log.isCompleted
                }))
            });
        }

        return {
            id: sessionEntity.id,
            date: new Date(sessionEntity.date),
            workoutDayId: sessionEntity.workoutDayId || undefined,
            workoutDayNameSnapshot: sessionEntity.workoutDayNameSnapshot,
            exercises: exercises
        };
    }

    async getSessionsByDateRange(startDate: Date, endDate: Date): Promise<WorkoutSession[]> {
        const sessions = await db.workoutSessions
            .where('date')
            .between(startDate.toISOString(), endDate.toISOString())
            .toArray();

        // Cargar detalles completos para cada sesión (N+1 query problem local, pero Dexie es rápido)
        const result: WorkoutSession[] = [];
        for (const s of sessions) {
            const fullSession = await this.getSessionById(s.id);
            if (fullSession) result.push(fullSession);
        }
        return result;
    }
}
