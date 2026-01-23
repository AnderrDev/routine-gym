import { RoutineRepository } from '../../domain/ports/RoutineRepository';
import { WeeklyRoutine } from '../../domain/entities/WeeklyRoutine';
import { AuthService } from '../../application/services/AuthService';

export class NestApiRoutineRepository implements RoutineRepository {
    private baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    private authService = new AuthService();

    async save(routine: WeeklyRoutine): Promise<void> {
        try {
            const user = this.authService.getCurrentUser();
            const token = this.authService.getToken();
            if (!user || !token) return;

            // Primero necesitamos los ejercicios del catálogo para tener sus IDs
            const exercisesResponse = await fetch(`${this.baseUrl}/exercises`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const catalogExercises = exercisesResponse.ok ? await exercisesResponse.json() : [];

            const routineDto = {
                name: routine.name || "Mi Rutina Semanal",
                userId: user.id,
                days: routine.days.map(day => ({
                    order: day.dayNumber,
                    name: day.name,
                    exercises: day.exercises.map((ex, idx) => {
                        // Si ya tenemos un ID de ejercicio válido (del generador o cargado), lo usamos directamente
                        let exerciseId = ex.id || '';

                        const isLikelyId = (id: string) => !!id && id.length > 20;

                        // Si el nombre no es el marcador de posición, intentamos buscar en el catálogo
                        if (ex.name && ex.name !== 'Cargando...') {
                            const catalogEx = catalogExercises.find((ce: any) =>
                                ce.name.toLowerCase() === ex.name!.toLowerCase().replace('⭐', '').trim()
                            );
                            if (catalogEx) exerciseId = catalogEx.id;
                        }

                        return {
                            exerciseId: isLikelyId(exerciseId) ? exerciseId : "f47ac10b-58cc-4372-a567-0e02b2c3d479",
                            targetSets: ex.sets,
                            targetReps: ex.reps,
                            restTime: ex.restTime ?? null,
                            defaultWeight: ex.defaultWeight ?? null,
                            order: idx + 1
                        };
                    })
                }))
            };

            // Determine if this is an update or create
            const isUpdate = routine.id && routine.id.length > 0;
            const url = isUpdate
                ? `${this.baseUrl}/routines/${routine.id}`
                : `${this.baseUrl}/routines`;
            const method = isUpdate ? 'PATCH' : 'POST';

            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(routineDto)
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Failed to save routine to API:', errorText);
                throw new Error(`API Error: ${errorText}`);
            }
        } catch (error) {
            console.error('Error saving routine to API:', error);
            throw error;
        }
    }

    async load(): Promise<WeeklyRoutine | null> {
        try {
            const user = this.authService.getCurrentUser();
            const token = this.authService.getToken();

            if (!user || !token) return null;

            const response = await fetch(`${this.baseUrl}/routines/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!response.ok) return null;

            const routines = await response.json();
            if (routines.length === 0) return null;

            const apiRoutine = routines[0];

            const weeklyRoutine: WeeklyRoutine = {
                id: apiRoutine.id,
                name: apiRoutine.name,
                description: apiRoutine.description,
                days: apiRoutine.workoutDays
                    .sort((a: any, b: any) => a.order - b.order)
                    .map((day: any) => ({
                        id: day.id,
                        dayNumber: day.order,
                        name: day.name,
                        focus: day.name.split(' (')[1]?.replace(')', '') || day.name,
                        exercises: day.routineExercises
                            .sort((a: any, b: any) => a.order - b.order)
                            .map((re: any) => ({
                                id: re.exerciseId,
                                routineExerciseId: re.id,
                                name: re.exercise.name,
                                sets: re.targetSets,
                                reps: re.targetReps,
                                restTime: re.restTime,
                                defaultWeight: re.defaultWeight,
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

    async generate(userId: string, config?: { trainingDays: number; goal: string; experienceLevel: string }): Promise<WeeklyRoutine> {
        const token = this.authService.getToken();
        const response = await fetch(`${this.baseUrl}/routines/generate/${userId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: config ? JSON.stringify(config) : undefined
        });

        if (!response.ok) {
            throw new Error('Failed to generate routine');
        }

        const data = await response.json();

        return {
            id: data.id || '',
            name: data.name,
            description: data.description,
            days: data.days.map((day: any) => ({
                id: day.id || '',
                dayNumber: day.order,
                name: day.name,
                focus: day.name.split(' (')[1]?.replace(')', '') || day.name,
                exercises: day.exercises.map((ex: any) => ({
                    id: ex.exerciseId,
                    name: ex.name || 'Cargando...',
                    sets: ex.targetSets,
                    reps: ex.targetReps,
                    restTime: ex.restTime,
                    defaultWeight: ex.defaultWeight,
                    isFinisher: false
                }))
            }))
        };
    }

    async delete(routineId: string): Promise<void> {
        const token = this.authService.getToken();
        if (!token) return;

        const response = await fetch(`${this.baseUrl}/routines/${routineId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!response.ok) {
            console.error('Failed to delete routine:', await response.text());
            throw new Error('Failed to delete routine');
        }
    }
}
