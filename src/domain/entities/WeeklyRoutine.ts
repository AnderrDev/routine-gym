import { WorkoutDay } from './WorkoutDay';

export interface WeeklyRoutine {
  id?: string;
  name: string;
  description?: string;
  days: WorkoutDay[];
}
