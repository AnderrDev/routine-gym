import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TrackingService } from '../TrackingService';
import { WorkoutSession } from '../../../domain/entities/WorkoutSession';

const mockRepository = {
    saveSession: vi.fn(),
    getSessionById: vi.fn(),
    getSessionsByDateRange: vi.fn(),
};

describe('TrackingService', () => {
    let service: TrackingService;

    beforeEach(() => {
        service = new TrackingService(mockRepository as any);
        vi.clearAllMocks();
    });

    it('should start a new session', async () => {
        const session = await service.startSession('day1', 'Day 1');
        expect(session.workoutDayId).toBe('day1');
        expect(mockRepository.saveSession).toHaveBeenCalled();
    });

    it('should delete a set (untoggle)', async () => {
        const session: WorkoutSession = {
            id: 's1',
            date: new Date(),
            workoutDayId: 'day1',
            workoutDayNameSnapshot: 'Day 1',
            exercises: [
                {
                    id: 'se1',
                    exerciseId: 'ex1',
                    exerciseNameSnapshot: 'Ex 1',
                    order: 0,
                    sets: [{ id: 'set1', setNumber: 1, weight: 20, reps: 10, isCompleted: true }]
                }
            ]
        };

        await service.deleteSet(session, 'ex1', 1);

        expect(session.exercises[0].sets.length).toBe(0);
        expect(mockRepository.saveSession).toHaveBeenCalledWith(session);
    });
});
