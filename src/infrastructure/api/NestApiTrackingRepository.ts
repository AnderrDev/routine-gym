import { TrackingRepository } from '../../domain/ports/TrackingRepository';
import { RoutineTracking } from '../../domain/entities/ExerciseTracking';
import { AuthService } from '../../application/services/AuthService';

export class NestApiTrackingRepository implements TrackingRepository {
    private baseUrl = 'http://localhost:3000';
    private authService = new AuthService();

    async save(tracking: RoutineTracking): Promise<void> {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) throw new Error('No user authenticated');

            // Persistencia local para "continuar sesión" tras recarga
            localStorage.setItem(`tracking_${user.id}`, JSON.stringify(tracking));

            // Encontrar el día activo con ejercicios completados para persistencia en API
            const activeDay = tracking.days.find(d => d.exercises.some(e => e.completed));
            if (!activeDay || !activeDay.id) return;

            const setLogs: any[] = [];
            activeDay.exercises.forEach(exercise => {
                if (exercise.completed && exercise.completedSets && exercise.id) {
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
                }
            });

            if (setLogs.length === 0) return;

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
                console.error('Failed to save tracking:', await response.text());
            }
        } catch (error) {
            console.error('Error saving tracking to API:', error);
        }
    }

    async load(): Promise<RoutineTracking | null> {
        try {
            const user = this.authService.getCurrentUser();
            if (!user) return null;

            const saved = localStorage.getItem(`tracking_${user.id}`);
            if (saved) {
                return JSON.parse(saved);
            }
            return null;
        } catch (error) {
            console.error('Error loading tracking from local storage:', error);
            return null;
        }
    }
}
