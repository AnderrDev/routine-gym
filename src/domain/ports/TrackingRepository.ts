import { RoutineTracking } from '../entities/ExerciseTracking';

export interface TrackingRepository {
  save(tracking: RoutineTracking, modifiedDayId?: string): Promise<void>;
  load(date?: Date): Promise<RoutineTracking | null>;
  loadHistory(): Promise<any[]>; // Devuelve el historial de sesiones
}

