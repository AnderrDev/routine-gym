import { db, RoutineEntity, WorkoutDayEntity, WorkoutSessionEntity, SessionExerciseEntity, SetLogEntity } from './db/db';
import { v4 as uuidv4 } from 'uuid';

export const seedDatabase = async () => {
    console.log("Starting seed...");

    // 1. Clear existing data
    await db.routines.clear();
    await db.workoutDays.clear();
    await db.workoutSessions.clear();
    await db.sessionExercises.clear();
    await db.setLogs.clear();

    const now = new Date().toISOString();

    // 2. Create a Routine
    const routineId = uuidv4();
    const routine: RoutineEntity = {
        id: routineId,
        name: "Rutina de Hipertrofia",
        description: "Rutina enfocada en ganancia muscular",
        createdAt: now,
        updatedAt: now
    };
    await db.routines.add(routine);

    // 3. Create Days & Exercises (Simplified Push/Pull/Legs)
    const day1Id = uuidv4();
    const day2Id = uuidv4();
    const day3Id = uuidv4();

    const days: WorkoutDayEntity[] = [
        {
            id: day1Id,
            routineId: routineId,
            name: "Empuje (Push)",
            focus: "Pecho, Hombro, Tríceps",
            order: 1,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 3, targetReps: "8-12", targetWeight: 60, name: "Press Banca" },
                { exerciseId: uuidv4(), order: 2, targetSets: 3, targetReps: "10-12", targetWeight: 40, name: "Press Militar" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "12-15", targetWeight: 25, name: "Extensiones Tríceps" }
            ] as any[] // Using any to inject name locally for lookups, though strict type doesn't have name in exercises array strictly speacking in some versions, but db.ts has { exerciseId, targetSets, targetReps, targetWeight, order }
        },
        {
            id: day2Id,
            routineId: routineId,
            name: "Tracción (Pull)",
            focus: "Espalda, Bíceps",
            order: 2,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 3, targetReps: "8-10", targetWeight: 70, name: "Dominadas" },
                { exerciseId: uuidv4(), order: 2, targetSets: 3, targetReps: "10-12", targetWeight: 50, name: "Remo con Barra" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "12-15", targetWeight: 15, name: "Curl de Bíceps" }
            ] as any[]
        },
        {
            id: day3Id,
            routineId: routineId,
            name: "Pierna (Legs)",
            focus: "Cuádriceps, Femoral",
            order: 3,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 4, targetReps: "6-8", targetWeight: 100, name: "Sentadilla" },
                { exerciseId: uuidv4(), order: 2, targetSets: 3, targetReps: "10-12", targetWeight: 80, name: "Prensa" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "12-15", targetWeight: 40, name: "Extensiones Cuádriceps" }
            ] as any[]
        }
    ];

    await db.workoutDays.bulkAdd(days);

    // 3.1. Populate Exercise Catalog (Fixes "Unknown Exercise" issue)
    const allExercises: any[] = [];
    days.forEach(day => {
        (day.exercises as any[]).forEach(ex => {
            allExercises.push({
                id: ex.exerciseId,
                name: ex.name,
                muscleGroup: (day.focus || 'General').split(',')[0].trim(), // Approximate muscle group from day focus
                description: `Ejercicio de ${day.name}`,
                createdAt: now,
                updatedAt: now
            });
        });
    });

    // Clear exercises table just in case (though cleared globally above? No, explicit clear is safer or assume clean slate)
    await db.exercises.clear();
    await db.exercises.bulkAdd(allExercises);

    // 4. Generate History (past 4 weeks)
    // Pattern: 
    // Week -4: Easy (RPE 7)
    // Week -3: Progress (Weight +)
    // Week -2: Peak (Weight ++)
    // Week -1: Deload (Weight -)

    const weeks = 4;
    const today = new Date();

    // Helper to add days
    const addDays = (date: Date, days: number) => {
        const result = new Date(date);
        result.setDate(result.getDate() + days);
        return result;
    }

    // Progression logic (simple multiplier)
    const progressions = [0.9, 0.95, 1.0, 0.85]; // -4, -3, -2, -1 (Deload)

    for (let w = 0; w < weeks; w++) {
        const loadFactor = progressions[w];

        // Let's say week starts on Monday provided current date reference
        // We'll just backdate from today in 7 day chunks
        const baseDate = addDays(today, -(weeks - w) * 7);

        // Session 1: Push (Monday-ish)
        await createSession(days[0], addDays(baseDate, 0), loadFactor, w, weeks);

        // Session 2: Pull (Wednesday-ish)
        await createSession(days[1], addDays(baseDate, 2), loadFactor, w, weeks);

        // Session 3: Legs (Friday-ish)
        await createSession(days[2], addDays(baseDate, 4), loadFactor, w, weeks);
    }

    console.log("Database seeded successfully!");
};

async function createSession(day: WorkoutDayEntity, date: Date, loadFactor: number, w: number, weeks: number) {
    const sessionId = uuidv4();
    const dateStr = date.toISOString();

    const session: WorkoutSessionEntity = {
        id: sessionId,
        date: dateStr,
        workoutDayId: day.id,
        workoutDayNameSnapshot: day.name,
        startTime: dateStr,
        endTime: new Date(date.getTime() + 60 * 60 * 1000).toISOString(), // 1 hour later
        createdAt: dateStr,
        updatedAt: dateStr
    };

    await db.workoutSessions.add(session);

    for (const ex of (day.exercises as any[])) {
        const exerciseBaseWeight = ex.targetWeight || 20;
        let usedWeight = Math.round((exerciseBaseWeight * loadFactor) / 2.5) * 2.5;

        // Scenario Tuning for "Today" (Last Week generated)
        // If it's the LAST generated week (current state for next session prediction), we want specific outcomes.
        // We are generating 4 weeks: w=0 (-4), w=1 (-3), w=2 (-2), w=3 (-1/Last recorded)
        // The "Next" session will look at w=3.

        let sets = ex.targetSets || 3;
        const targetRepsString = ex.targetReps || "8-12";
        const parts = targetRepsString.split('-');
        const minReps = parseInt(parts[0]);
        const maxReps = parts[1] ? parseInt(parts[1]) : minReps;

        const sessionExerciseId = uuidv4();
        const sessionExercise: SessionExerciseEntity = {
            id: sessionExerciseId,
            workoutSessionId: sessionId,
            exerciseId: ex.exerciseId,
            exerciseNameSnapshot: ex.name,
            order: ex.order,
            createdAt: dateStr,
            updatedAt: dateStr
        };

        await db.sessionExercises.add(sessionExercise);

        for (let s = 1; s <= sets; s++) {
            let performedReps = maxReps; // Default to perfect top range

            // TUNE LAST RECORDED SESSION (w=3) to force suggestions for NEXT session
            if (w === weeks - 1) {
                // Exercise 1: Force INCREASE (Exceeded max reps)
                if (ex.order === 1) {
                    performedReps = maxReps + 1; // 13 reps for 8-12
                    usedWeight = exerciseBaseWeight;
                }
                // Exercise 2: Force DECREASE (Failed min reps)
                else if (ex.order === 2) {
                    performedReps = minReps - 2; // Fail significantly
                    usedWeight = exerciseBaseWeight + 10; // Too heavy
                }
                // Exercise 3: Force MAINTAIN (Achieved range)
                else {
                    performedReps = minReps + 1; // Middle of range
                    usedWeight = exerciseBaseWeight;
                }
            } else {
                // Previous weeks history (normal progression)
                if (w === 2) { performedReps = minReps; } // Week -2 struggle
            }

            const setLog: SetLogEntity = {
                id: uuidv4(),
                sessionExerciseId: sessionExerciseId,
                setNumber: s,
                weight: usedWeight,
                reps: performedReps,
                rpe: 8,
                isCompleted: performedReps >= minReps,
                createdAt: dateStr,
                updatedAt: dateStr
            };

            await db.setLogs.add(setLog);
        }
    }
}
