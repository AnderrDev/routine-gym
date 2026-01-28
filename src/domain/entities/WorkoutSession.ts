export interface SetLog {
    id: string;
    setNumber: number;
    weight: number;
    reps: number;
    rpe?: number;
    isCompleted: boolean;
}

export interface SessionExercise {
    id: string; // UUID
    exerciseId: string; // Reference to Catalog Exercise
    exerciseNameSnapshot: string;
    order: number;
    notes?: string;
    sets: SetLog[];
}

export interface WorkoutSession {
    id?: string;
    date: Date;
    workoutDayId?: string; // Optional linkage to a Routine's Day
    workoutDayNameSnapshot: string;
    exercises: SessionExercise[];
}
