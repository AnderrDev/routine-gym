export interface WeightHistoryEntry {
  weight: number;
  date: string; // ISO date string
  dayNumber: number;
  completed?: boolean;
}

export interface ExerciseTracking {
  id?: string; // Exercise ID (backend)
  dayNumber: number;
  exerciseIndex: number;
  completed: boolean;
  completedAt?: string; // ISO date string
  weight?: number; // Peso actual en kg
  reps?: number; // Cantidad de repeticiones
  weightHistory?: WeightHistoryEntry[]; // Historial de pesos con timestamps
  completedSets?: boolean[]; // Array de series completadas [true, false, true, false] = serie 1 y 3 completadas
  repsPerSet?: (number | undefined)[]; // Array de reps reales por serie [12, 12, 10, 8]
}

export interface DayTracking {
  id?: string; // WorkoutDay ID (backend)
  dayNumber: number;
  exercises: ExerciseTracking[];
}

export interface RoutineTracking {
  days: DayTracking[];
}

