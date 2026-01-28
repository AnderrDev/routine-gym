import { db } from '../db/db';
import { v4 as uuidv4 } from 'uuid';

export class LocalSeed {
    static async seed(userId: string) {
        console.log('🌱 Starting Local Seed for user:', userId);

        // Check if data already exists to avoid duplicates (naive check)
        const existingRoutine = await db.routines.toArray();
        if (existingRoutine.length > 0) {
            console.log('⚠️ Data likely already seeded. Skipping.');
            return;
        }

        const now = new Date().toISOString();

        // 1. Create Default Exercises (Subset of common exercises)
        const exercisesData = [
            { name: 'Press Banca', muscleGroup: 'Pecho' },
            { name: 'Sentadilla', muscleGroup: 'Pierna' },
            { name: 'Peso Muerto', muscleGroup: 'Espalda/Pierna' },
            { name: 'Press Militar', muscleGroup: 'Hombro' },
            { name: 'Dominadas', muscleGroup: 'Espalda' },
            { name: 'Remo con Barra', muscleGroup: 'Espalda' },
            { name: 'Fondos', muscleGroup: 'Pecho/Tríceps' },
            { name: 'Curl de Bíceps', muscleGroup: 'Bíceps' },
            { name: 'Extension de Tríceps', muscleGroup: 'Tríceps' },
            { name: 'Elevaciones Laterales', muscleGroup: 'Hombro' },
            { name: 'Prensa', muscleGroup: 'Pierna' },
            { name: 'Zancadas', muscleGroup: 'Pierna' },
            { name: 'Plancha', muscleGroup: 'Abdomen' },
            { name: 'Crunch Abdominal', muscleGroup: 'Abdomen' },
        ];

        const exerciseIdMap = new Map<string, string>();

        for (const ex of exercisesData) {
            const id = uuidv4();
            await db.exercises.add({
                id,
                name: ex.name,
                muscleGroup: ex.muscleGroup
            });
            exerciseIdMap.set(ex.name, id);
        }
        console.log('✅ Exercises created');

        // 2. Create Default Routine (Upper/Lower Split 4 Days)
        const routineId = uuidv4();
        await db.routines.add({
            id: routineId,
            name: 'Rutina Torso/Pierna (4 Días)',
            description: 'Rutina balanceada para ganar fuerza e hipertrofia. Frecuencia 2.',
            createdAt: now,
            updatedAt: now
        });

        // 3. Create Workout Days
        const daysData = [
            {
                name: 'Torso A (Fuerza)',
                focus: 'Torso General',
                dayNumber: 1,
                exercises: [
                    { name: 'Press Banca', sets: 4, reps: '6-8' },
                    { name: 'Remo con Barra', sets: 4, reps: '6-8' },
                    { name: 'Press Militar', sets: 3, reps: '8-10' },
                    { name: 'Dominadas', sets: 3, reps: 'Fall' },
                    { name: 'Fondos', sets: 3, reps: '10-12' }
                ]
            },
            {
                name: 'Pierna A (Fuerza)',
                focus: 'Pierna General',
                dayNumber: 2,
                exercises: [
                    { name: 'Sentadilla', sets: 4, reps: '6-8' },
                    { name: 'Peso Muerto', sets: 3, reps: '6-8' },
                    { name: 'Prensa', sets: 3, reps: '10-12' },
                    { name: 'Zancadas', sets: 3, reps: '12 c/u' },
                    { name: 'Plancha', sets: 3, reps: '1 min' }
                ]
            },
            {
                name: 'Torso B (Hipertrofia)',
                focus: 'Torso Accesorios',
                dayNumber: 3,
                exercises: [
                    { name: 'Press Banca', sets: 3, reps: '10-12' },
                    { name: 'Remo con Barra', sets: 3, reps: '10-12' },
                    { name: 'Elevaciones Laterales', sets: 4, reps: '12-15' },
                    { name: 'Curl de Bíceps', sets: 3, reps: '12-15' },
                    { name: 'Extension de Tríceps', sets: 3, reps: '12-15' }
                ]
            },
            {
                name: 'Pierna B (Hipertrofia)',
                focus: 'Pierna Accesorios',
                dayNumber: 4,
                exercises: [
                    { name: 'Sentadilla', sets: 3, reps: '10-12' },
                    { name: 'Prensa', sets: 4, reps: '12-15' },
                    { name: 'Zancadas', sets: 3, reps: '15 c/u' },
                    { name: 'Crunch Abdominal', sets: 4, reps: '15-20' }
                ]
            }
        ];

        for (const day of daysData) {
            await db.workoutDays.add({
                id: uuidv4(),
                routineId: routineId,
                name: day.name,
                focus: day.focus,
                order: day.dayNumber,
                createdAt: now,
                updatedAt: now,
                exercises: day.exercises.map((ex, idx) => ({
                    exerciseId: exerciseIdMap.get(ex.name) || 'unknown',
                    targetSets: ex.sets,
                    targetReps: ex.reps,
                    order: idx + 1
                }))
            });
        }

        console.log('✅ Routine created');

        // (Optional) Simular un entreno previo si se desea
        console.log('🎉 Local Seed Completed');
    }
}
