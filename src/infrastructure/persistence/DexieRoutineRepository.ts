import { RoutineRepository } from '../../domain/ports/RoutineRepository';
import { WeeklyRoutine } from '../../domain/entities/WeeklyRoutine';
import { db } from './db/db';
import { v4 as uuidv4 } from 'uuid';

export class DexieRoutineRepository implements RoutineRepository {
    async save(routine: WeeklyRoutine): Promise<void> {
        const routineId = routine.id || uuidv4();
        const now = new Date().toISOString();

        // 1. Guardar la entidad Routine
        await db.routines.put({
            id: routineId,
            name: routine.name,
            description: routine.description,
            createdAt: now,
            updatedAt: now,
        });

        // 2. Guardar los días (WorkoutDays)
        await db.workoutDays.where('routineId').equals(routineId).delete();

        for (const day of routine.days) {
            const dayId = day.id || uuidv4(); // Ensure we have an ID

            await db.workoutDays.put({
                id: dayId,
                routineId: routineId,
                name: day.name,
                focus: day.focus,
                order: day.dayNumber, // Mapping dayNumber -> order
                createdAt: now,
                updatedAt: now,
                exercises: day.exercises.map(ex => ({
                    exerciseId: ex.id || 'unknown', // Persist ID
                    targetSets: ex.sets,            // Map sets -> targetSets
                    targetReps: ex.reps,            // Map reps -> targetReps
                    targetWeight: ex.defaultWeight, // Map weight
                    order: 0,
                }))
            });
        }
    }

    async load(): Promise<WeeklyRoutine | null> {
        const routineEntity = await db.routines.orderBy('updatedAt').last();

        if (!routineEntity) return null;

        const daysEntities = await db.workoutDays
            .where('routineId')
            .equals(routineEntity.id)
            .sortBy('order');

        // Mapeo inverso de DB a Entidad de Dominio
        const mappedDays = await Promise.all(daysEntities.map(async (day) => {
            const mappedExercises = await Promise.all(day.exercises.map(async (ex) => {
                let name = 'Unknown Exercise';

                // Try to fetch name from catalog if possible
                if (ex.exerciseId) {
                    const exerciseEntity = await db.exercises.get(ex.exerciseId);
                    if (exerciseEntity) name = exerciseEntity.name;
                }

                return {
                    id: ex.exerciseId,
                    name: name,
                    sets: ex.targetSets,
                    reps: ex.targetReps,
                    defaultWeight: ex.targetWeight, // Restore weight
                    restTime: 60, // Default since not in DB entity logic yet
                    // routineExerciseId not strictly needed for local View, but helpful.
                };
            }));

            return {
                id: day.id,
                dayNumber: day.order,
                name: day.name,
                focus: day.focus || 'General',
                exercises: mappedExercises
            };
        }));

        const routine: WeeklyRoutine = {
            id: routineEntity.id,
            name: routineEntity.name,
            description: routineEntity.description || '',
            days: mappedDays
        };

        return routine;
    }

    async generate(_userId: string, _config: any): Promise<WeeklyRoutine> {
        throw new Error("Method not implemented.");
    }

    async delete(routineId: string): Promise<void> {
        await db.transaction('rw', db.routines, db.workoutDays, () => {
            db.workoutDays.where('routineId').equals(routineId).delete();
            db.routines.delete(routineId);
        });
    }
}
