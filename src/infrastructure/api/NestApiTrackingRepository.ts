import { TrackingRepository } from '../../domain/ports/TrackingRepository';
import { RoutineTracking } from '../../domain/entities/ExerciseTracking';
import { AuthService } from '../../application/services/AuthService';

export class NestApiTrackingRepository implements TrackingRepository {
    private baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    private authService = new AuthService();

    async save(tracking: RoutineTracking, modifiedDayId?: string): Promise<void> {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) throw new Error('No user authenticated');

            // Si nos dicen qué día se modificó, usamos ese. Si no, buscamos el primero activo.
            let activeDay;
            if (modifiedDayId) {
                activeDay = tracking.days.find(d => d.id === modifiedDayId);
            } else {
                activeDay = tracking.days.find(d => d.exercises.some(e => e.completedSets?.some(s => s === true)));
            }

            if (!activeDay) {
                console.log('Sync: No active day found to sync.');
                return;
            }

            if (!activeDay.id) {
                console.warn('Sync: Active day found but missing ID.');
                return;
            }

            const setLogs: any[] = [];
            activeDay.exercises.forEach(exercise => {
                // Sincronizar series si el ejercicio tiene sets marcados e ID de base de datos
                if (exercise.completedSets && exercise.id) {
                    exercise.completedSets.forEach((isCompleted, index) => {
                        if (isCompleted) {
                            setLogs.push({
                                exerciseId: exercise.id,
                                setNumber: index + 1,
                                weight: exercise.weight || 0,
                                reps: exercise.reps || 0,
                                isCompleted: true
                            });
                        }
                    });
                } else if (exercise.completedSets?.some(s => s === true)) {
                    console.warn(`Sync: Exercise at index ${exercise.exerciseIndex} has completed sets but missing ID.`);
                }
            });

            if (setLogs.length === 0) {
                console.log('Sync: No sets to upload for current exercises.');
                return;
            }

            console.log(`Sync: Uploading ${setLogs.length} sets to API...`);

            const response = await fetch(`${this.baseUrl}/tracking`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.authService.getToken()}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    workoutDayId: activeDay.id,
                    setLogs
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Failed to sync tracking with API:', errorText);
            } else {
                console.log('Sync: Tracking successfully updated in API.');
            }
        } catch (error) {
            console.error('Error saving tracking to API:', error);
        }
    }

    async load(date?: Date): Promise<RoutineTracking | null> {
        try {
            const user = this.authService.getCurrentUser();
            const token = this.authService.getToken();
            if (!user || !token) return null;

            // Obtener el historial completo
            const response = await fetch(`${this.baseUrl}/tracking/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) return null;

            const history = await response.json();
            if (!history || history.length === 0) return null;

            // Calcular el rango de la semana seleccionada
            const referenceDate = date ? new Date(date) : new Date();

            // Ajustar al lunes de la semana actual/seleccionada
            const day = referenceDate.getDay();
            const diff = referenceDate.getDate() - day + (day === 0 ? -6 : 1); // ajustar cuando es domingo

            const startOfWeek = new Date(referenceDate);
            startOfWeek.setDate(diff);
            startOfWeek.setHours(0, 0, 0, 0);

            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);
            endOfWeek.setHours(23, 59, 59, 999);

            console.log(`Sync: Loading tracking for week: ${startOfWeek.toISOString()} - ${endOfWeek.toISOString()}`);

            const recentSessions = history.filter((session: any) => {
                const sessionDate = new Date(session.date);
                return sessionDate >= startOfWeek && sessionDate <= endOfWeek;
            });

            if (recentSessions.length === 0) {
                console.log('Sync: No sessions found for this week.');
                // Retornamos null para que la UI muestre la rutina vacía (sin tracking)
                return null;
            }

            console.log(`Sync: Found ${recentSessions.length} sessions in the last 7 days.`);

            // Agrupar por workoutDayId, manteniendo solo la más reciente para cada día
            const latestSessionsByDay: Record<string, any> = {};
            recentSessions.forEach((session: any) => {
                const dayId = session.workoutDayId;
                if (!dayId) return;

                // Si no tenemos sesión para este día o la actual es más reciente, la guardamos
                if (!latestSessionsByDay[dayId] || new Date(session.date) > new Date(latestSessionsByDay[dayId].date)) {
                    latestSessionsByDay[dayId] = session;
                }
            });

            // Construir el objeto RoutineTracking con todos los días encontrados
            const dayTrackings: any[] = [];

            Object.values(latestSessionsByDay).forEach((session: any) => {
                // Agrupar SetLogs por ejercicio
                const logsByExercise: Record<string, any[]> = {};
                session.setLogs.forEach((log: any) => {
                    const exerciseId = log.exerciseId;
                    if (!logsByExercise[exerciseId]) {
                        logsByExercise[exerciseId] = [];
                    }
                    logsByExercise[exerciseId].push(log);
                });

                const exercises: any[] = [];

                // Reconstruir ExerciseTracking para la sesión
                Object.entries(logsByExercise).forEach(([exerciseId, logs]) => {
                    const completedSets: boolean[] = [];
                    let maxSetIndex = 0;

                    logs.forEach(log => {
                        const setIndex = log.setNumber - 1;
                        if (setIndex >= 0) {
                            completedSets[setIndex] = true;
                            if (log.setNumber > maxSetIndex) maxSetIndex = log.setNumber;
                        }
                    });

                    // Rellenar huecos
                    for (let i = 0; i < maxSetIndex; i++) {
                        if (completedSets[i] === undefined) completedSets[i] = false;
                    }

                    exercises.push({
                        id: exerciseId,
                        exerciseIndex: 0, // Se hidratará en RoutineService
                        dayNumber: session.workoutDay?.order || 1,
                        completed: false, // Se recalcula en RoutineService
                        completedSets: completedSets,
                        weight: logs[0]?.weight || 0,
                        reps: logs[0]?.reps || 0
                    });
                });

                dayTrackings.push({
                    id: session.workoutDayId,
                    dayNumber: session.workoutDay?.order || 1,
                    exercises: exercises
                });
            });

            const tracking: RoutineTracking = {
                days: dayTrackings
            };

            console.log(`Sync: Restored tracking for ${dayTrackings.length} distinct days.`);
            return tracking;

        } catch (error) {
            console.error('Error restoring session from API:', error);
            return null;
        }
    }

    async loadHistory(): Promise<any[]> {
        try {
            const user = this.authService.getCurrentUser();
            const token = this.authService.getToken();
            if (!user || !token) return [];

            const response = await fetch(`${this.baseUrl}/tracking/user/${user.id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) return [];

            return await response.json();
        } catch (error) {
            console.error('Error loading history from API:', error);
            return [];
        }
    }
}
