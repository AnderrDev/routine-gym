import { WorkoutSession } from '../entities/WorkoutSession';

export interface TrackingRepository {
  saveSession(session: WorkoutSession): Promise<void>;
  getSessionById(sessionId: string): Promise<WorkoutSession | null>;
  getSessionsByDateRange(startDate: Date, endDate: Date): Promise<WorkoutSession[]>;
  // Legacy methods can be removed or kept if needed for gradual migration
}

