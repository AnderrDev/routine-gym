export interface Exercise {
  id?: string;
  routineExerciseId?: string;
  name: string;
  sets: number;
  reps: string;
  restTime?: number;
  defaultWeight?: number;
  isFinisher?: boolean;
}

