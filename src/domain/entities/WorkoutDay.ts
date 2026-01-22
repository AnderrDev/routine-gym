import { Exercise } from './Exercise';

export interface WorkoutDay {
  id?: string;
  dayNumber: number;
  name: string;
  focus: string;
  exercises: Exercise[];
}

