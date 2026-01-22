import { WeeklyRoutine } from '../entities/WeeklyRoutine';

export interface RoutineRepository {
  save(routine: WeeklyRoutine): Promise<void>;
  load(): Promise<WeeklyRoutine | null>;
  generate(userId: string, config?: { trainingDays: number; goal: string; experienceLevel: string }): Promise<WeeklyRoutine>;
  delete(routineId: string): Promise<void>;
}

