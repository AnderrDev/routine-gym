import { db, RoutineEntity, WorkoutDayEntity } from './db/db';
import { v4 as uuidv4 } from 'uuid';

export const seedDatabase = async () => {
    console.log("🌱 Cargando rutina de 7 días...");

    // 1. Clear existing data
    await db.routines.clear();
    await db.workoutDays.clear();
    await db.workoutSessions.clear();
    await db.sessionExercises.clear();
    await db.setLogs.clear();
    await db.exercises.clear();

    const now = new Date().toISOString();

    // 2. Create Routine
    const routineId = uuidv4();
    const routine: RoutineEntity = {
        id: routineId,
        name: "Rutina Push/Pull/Legs 7 Días",
        description: "Rutina completa de hipertrofia con enfoque push/pull/legs",
        createdAt: now,
        updatedAt: now
    };
    await db.routines.add(routine);

    // 4. Define all days with exercises
    const days: WorkoutDayEntity[] = [
        // DÍA 1 - PUSH
        {
            id: uuidv4(),
            routineId: routineId,
            name: "Push",
            focus: "Pecho, Hombro, Tríceps",
            order: 1,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 4, targetReps: "6-8", targetWeight: 60, name: "Press banca barra" },
                { exerciseId: uuidv4(), order: 2, targetSets: 4, targetReps: "8-10", targetWeight: 50, name: "Press inclinado mancuernas" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "10-12", targetWeight: 45, name: "Press plano mancuernas" },
                { exerciseId: uuidv4(), order: 4, targetSets: 3, targetReps: "12-15", targetWeight: 30, name: "Aperturas en polea" },
                { exerciseId: uuidv4(), order: 5, targetSets: 3, targetReps: "6-8", targetWeight: 40, name: "Press militar barra" },
                { exerciseId: uuidv4(), order: 6, targetSets: 3, targetReps: "12-15", targetWeight: 25, name: "Extensión tríceps en polea" },
                { exerciseId: uuidv4(), order: 7, targetSets: 3, targetReps: "10-12", targetWeight: 30, name: "Press francés barra EZ" }
            ] as any[]
        },
        // DÍA 2 - PULL PESADO
        {
            id: uuidv4(),
            routineId: routineId,
            name: "Pull Pesado",
            focus: "Espalda, Bíceps",
            order: 2,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 4, targetReps: "6-8", targetWeight: 50, name: "Jalón al pecho" },
                { exerciseId: uuidv4(), order: 2, targetSets: 4, targetReps: "6-8", targetWeight: 60, name: "Remo con barra" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "10-12", targetWeight: 45, name: "Jalón cerrado" },
                { exerciseId: uuidv4(), order: 4, targetSets: 3, targetReps: "12", targetWeight: 40, name: "Remo en polea" },
                { exerciseId: uuidv4(), order: 5, targetSets: 3, targetReps: "15-20", targetWeight: 20, name: "Face pulls" },
                { exerciseId: uuidv4(), order: 6, targetSets: 3, targetReps: "8-10", targetWeight: 30, name: "Curl bíceps barra" },
                { exerciseId: uuidv4(), order: 7, targetSets: 3, targetReps: "12", targetWeight: 25, name: "Curl martillo" },
                { exerciseId: uuidv4(), order: 8, targetSets: 1, targetReps: "20", targetWeight: 25, name: "Pullover polea", isFinisher: true }
            ] as any[]
        },
        // DÍA 3 - PIERNA (Cuádriceps)
        {
            id: uuidv4(),
            routineId: routineId,
            name: "Pierna - Cuádriceps",
            focus: "Cuádriceps y tren inferior",
            order: 3,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 4, targetReps: "6-8", targetWeight: 80, name: "Sentadilla libre" },
                { exerciseId: uuidv4(), order: 2, targetSets: 4, targetReps: "10-12", targetWeight: 100, name: "Prensa inclinada" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "8-10", targetWeight: 70, name: "Hack squat" },
                { exerciseId: uuidv4(), order: 4, targetSets: 3, targetReps: "10-12", targetWeight: 40, name: "Zancadas caminando" },
                { exerciseId: uuidv4(), order: 5, targetSets: 3, targetReps: "12-15", targetWeight: 50, name: "Extensiones + drop" },
                { exerciseId: uuidv4(), order: 6, targetSets: 4, targetReps: "12-15", targetWeight: 60, name: "Gemelos de pie" }
            ] as any[]
        },
        // DÍA 4 - HOMBRO + ABDOMEN
        {
            id: uuidv4(),
            routineId: routineId,
            name: "Hombro + Abdomen",
            focus: "Desarrollo de hombros y core",
            order: 4,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 4, targetReps: "6-8", targetWeight: 40, name: "Press militar" },
                { exerciseId: uuidv4(), order: 2, targetSets: 4, targetReps: "12-15", targetWeight: 15, name: "Elevación lateral en polea" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "15-20", targetWeight: 12, name: "Elevación lateral mancuerna" },
                { exerciseId: uuidv4(), order: 4, targetSets: 3, targetReps: "12-15", targetWeight: 20, name: "Reverse fly máquina" },
                { exerciseId: uuidv4(), order: 5, targetSets: 3, targetReps: "15-20", targetWeight: 20, name: "Face pull" },
                { exerciseId: uuidv4(), order: 6, targetSets: 3, targetReps: "12-15", targetWeight: 30, name: "Crunch en polea" },
                { exerciseId: uuidv4(), order: 7, targetSets: 3, targetReps: "10-15", targetWeight: 0, name: "Elevación de piernas" },
                { exerciseId: uuidv4(), order: 8, targetSets: 2, targetReps: "20-30", targetWeight: 0, name: "Plancha RKC" }
            ] as any[]
        },
        // DÍA 5 - PULL METABÓLICO
        {
            id: uuidv4(),
            routineId: routineId,
            name: "Pull Metabólico",
            focus: "Espalda + Brazos (mayor volumen)",
            order: 5,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 4, targetReps: "12-15", targetWeight: 45, name: "Jalón agarre neutro estrecho" },
                { exerciseId: uuidv4(), order: 2, targetSets: 4, targetReps: "12-15", targetWeight: 50, name: "Remo máquina pecho soportado" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "12-15", targetWeight: 45, name: "Remo en polea baja" },
                { exerciseId: uuidv4(), order: 4, targetSets: 3, targetReps: "15-20", targetWeight: 20, name: "Reverse fly en máquina" },
                { exerciseId: uuidv4(), order: 5, targetSets: 3, targetReps: "12-15", targetWeight: 25, name: "Curl en polea de pie" },
                { exerciseId: uuidv4(), order: 6, targetSets: 3, targetReps: "12-15", targetWeight: 20, name: "Curl inclinado mancuernas" },
                { exerciseId: uuidv4(), order: 7, targetSets: 2, targetReps: "12-15", targetWeight: 22, name: "Curl martillo" },
                { exerciseId: uuidv4(), order: 8, targetSets: 2, targetReps: "15-20", targetWeight: 20, name: "Face pulls moderados" }
            ] as any[]
        },
        // DÍA 6 - PIERNA (Femoral + Glúteo)
        {
            id: uuidv4(),
            routineId: routineId,
            name: "Pierna - Femoral + Glúteo",
            focus: "Isquiotibiales y glúteos",
            order: 6,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 4, targetReps: "6-8", targetWeight: 70, name: "Peso muerto rumano" },
                { exerciseId: uuidv4(), order: 2, targetSets: 4, targetReps: "8-10", targetWeight: 80, name: "Hip Thrust con barra" },
                { exerciseId: uuidv4(), order: 3, targetSets: 4, targetReps: "10-12", targetWeight: 40, name: "Curl femoral acostado" },
                { exerciseId: uuidv4(), order: 4, targetSets: 3, targetReps: "12-15", targetWeight: 30, name: "Back extension" },
                { exerciseId: uuidv4(), order: 5, targetSets: 3, targetReps: "10-12", targetWeight: 35, name: "Sentadilla búlgara" },
                { exerciseId: uuidv4(), order: 6, targetSets: 4, targetReps: "12-15", targetWeight: 50, name: "Gemelo sentado" }
            ] as any[]
        },
        // DÍA 7 - FULL BODY METABÓLICO
        {
            id: uuidv4(),
            routineId: routineId,
            name: "Full Body Metabólico",
            focus: "Cuerpo completo + Core",
            order: 7,
            createdAt: now,
            updatedAt: now,
            exercises: [
                { exerciseId: uuidv4(), order: 1, targetSets: 3, targetReps: "15-20", targetWeight: 60, name: "Sentadilla Hack" },
                { exerciseId: uuidv4(), order: 2, targetSets: 3, targetReps: "12-15", targetWeight: 40, name: "Press inclinado mancuernas" },
                { exerciseId: uuidv4(), order: 3, targetSets: 3, targetReps: "12-15", targetWeight: 45, name: "Remo en polea baja" },
                { exerciseId: uuidv4(), order: 4, targetSets: 3, targetReps: "15-20", targetWeight: 12, name: "Elevaciones laterales" },
                { exerciseId: uuidv4(), order: 5, targetSets: 2, targetReps: "12-15", targetWeight: 25, name: "Curl en polea" },
                { exerciseId: uuidv4(), order: 6, targetSets: 2, targetReps: "12-15", targetWeight: 25, name: "Tríceps cuerda" },
                { exerciseId: uuidv4(), order: 7, targetSets: 3, targetReps: "15-20", targetWeight: 0, name: "Circuito core" }
            ] as any[]
        }
    ];

    // 5. Save days
    await db.workoutDays.bulkAdd(days);

    // 6. Populate exercise catalog
    const allExercises: { id: string; name: string; muscleGroup: string; createdAt: string; updatedAt: string }[] = [];
    days.forEach((day) => {
        day.exercises.forEach((ex: any) => {
            allExercises.push({
                id: ex.exerciseId,
                name: ex.name,
                muscleGroup: day.focus || 'General', // Use day focus as muscle group
                createdAt: now,
                updatedAt: now
            });
        });
    });
    await db.exercises.bulkAdd(allExercises);

    console.log("✅ Rutina cargada exitosamente!");
    console.log("📋 Rutina: Push/Pull/Legs 7 días completa");
};
