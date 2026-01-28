import Dexie, { Table } from 'dexie';

// --- Entidades ---

export interface UserEntity {
    id: string;
    email: string;
    name?: string;
    password?: string; // Dummy hash or simple string for local
    age?: number;
    height?: number;
    weight?: number;
    goal?: string;
    experienceLevel?: string;
    trainingMonths?: number;
    createdAt: string;
    updatedAt: string;
}

export interface RoutineEntity {
    id: string;
    name: string;
    description?: string;
    createdAt: string; // ISO String
    updatedAt: string; // ISO String
}

export interface WorkoutDayEntity {
    id: string;
    routineId: string;
    name: string;
    focus?: string; // Newly added to match Domain
    order: number;
    // Desnormalizado para simplicidad en lectura
    exercises: {
        exerciseId: string;
        targetSets: number;
        targetReps: string;
        targetWeight?: number; // Added for persistence
        order: number;
    }[];
    createdAt: string;
    updatedAt: string;
}

export interface ExerciseEntity {
    id: string;
    name: string;
    muscleGroup: string;
}

// --- Tracking ---

export interface WorkoutSessionEntity {
    id: string;
    date: string; // ISO String
    workoutDayId?: string | null; // Nullable para preservar historia si se borra la rutina
    workoutDayNameSnapshot: string;
    notes?: string;
    startTime: string;
    endTime?: string;
    createdAt: string;
    updatedAt: string;
}

export interface SessionExerciseEntity {
    id: string;
    workoutSessionId: string;
    exerciseId: string;
    exerciseNameSnapshot: string;
    order: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface SetLogEntity {
    id: string;
    sessionExerciseId: string;
    setNumber: number;
    weight: number;
    reps: number;
    rpe?: number;
    isCompleted: boolean;
    createdAt: string;
    updatedAt: string;
}

// --- Base de Datos ---

export class GymDatabase extends Dexie {
    routines!: Table<RoutineEntity, string>;
    workoutDays!: Table<WorkoutDayEntity, string>;
    exercises!: Table<ExerciseEntity, string>;

    workoutSessions!: Table<WorkoutSessionEntity, string>;
    sessionExercises!: Table<SessionExerciseEntity, string>;
    setLogs!: Table<SetLogEntity, string>;

    users!: Table<UserEntity, string>;

    constructor() {
        super('GymDB');

        this.version(1).stores({
            routines: 'id, createdAt',
            workoutDays: 'id, routineId, order',
            exercises: 'id, name, muscleGroup',

            workoutSessions: 'id, date, workoutDayId',
            sessionExercises: 'id, workoutSessionId', // Indexado para buscar por sesión
            setLogs: 'id, sessionExerciseId' // Indexado para buscar por ejercicio de sesión
        });

        // Upgrade to v2 to add users table
        this.version(2).stores({
            users: 'id, email' // Email indexed for login
        });

        // Upgrade to v3 to add missing indexes for sorting and querying
        this.version(3).stores({
            routines: 'id, createdAt, updatedAt', // Added updatedAt for fetching latest
            sessionExercises: 'id, workoutSessionId, order', // Added order for sorting
            setLogs: 'id, sessionExerciseId, setNumber' // Added setNumber for sorting
        });
    }
}

export const db = new GymDatabase();
