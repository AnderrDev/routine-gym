import { TrackingRepository } from '../../domain/ports/TrackingRepository';
import { RoutineTracking } from '../../domain/entities/ExerciseTracking';

export class NestApiTrackingRepository implements TrackingRepository {
    // private baseUrl = 'http://localhost:3000';

    async save(_tracking: RoutineTracking): Promise<void> {
        console.log('Save tracking called. Integration with normalized Session/SetLog pending.');
    }

    async load(): Promise<RoutineTracking | null> {
        try {
            // const response = await fetch(`${this.baseUrl}/tracking`);
            // if (!response.ok) return null;
            // const sessions = await response.json();

            return null;
        } catch (error) {
            console.error('Error loading tracking from API:', error);
            return null;
        }
    }
}
