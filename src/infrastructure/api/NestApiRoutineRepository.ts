import { RoutineRepository } from '../../domain/ports/RoutineRepository';
import { WeeklyRoutine } from '../../domain/entities/WeeklyRoutine';

export class NestApiRoutineRepository implements RoutineRepository {
    private baseUrl = 'http://localhost:3000';

    async save(_routine: WeeklyRoutine): Promise<void> {
        console.log('Save routine called, but not fully implemented in API yet');
    }

    async load(): Promise<WeeklyRoutine | null> {
        try {
            const response = await fetch(`${this.baseUrl}/routines`);
            if (!response.ok) return null;

            const routines = await response.json();
            if (routines.length === 0) return null;

            const apiRoutine = routines[0];

            const weeklyRoutine: WeeklyRoutine = {
                days: apiRoutine.workoutDays
                    .sort((a: any, b: any) => a.order - b.order)
                    .map((day: any) => ({
                        dayNumber: day.order,
                        name: day.name,
                        focus: day.name.split(' (')[1]?.replace(')', '') || day.name,
                        exercises: day.routineExercises
                            .sort((a: any, b: any) => a.order - b.order)
                            .map((re: any) => ({
                                name: re.exercise.name,
                                sets: re.targetSets,
                                reps: re.targetReps,
                                isFinisher: re.exercise.name.includes('⭐'),
                            })),
                    })),
            };

            return weeklyRoutine;
        } catch (error) {
            console.error('Error loading routine from API:', error);
            return null;
        }
    }
}
