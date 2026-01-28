import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RoutineService } from '../RoutineService';
import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';

const mockRepository = {
    save: vi.fn(),
    load: vi.fn(),
    generate: vi.fn(),
    delete: vi.fn(),
};

describe('RoutineService', () => {
    let service: RoutineService;

    beforeEach(() => {
        service = new RoutineService(mockRepository as any);
        vi.clearAllMocks();
    });

    it('should save a routine', async () => {
        const routine: WeeklyRoutine = { id: '1', name: 'Test', days: [] };
        await service.saveRoutine(routine);
        expect(mockRepository.save).toHaveBeenCalledWith(routine);
    });

    it('should update exercise weight in routine', async () => {
        const storedRoutine: WeeklyRoutine = {
            id: '1',
            name: 'Test',
            days: [
                {
                    id: 'd1', dayNumber: 1, name: 'Day 1', focus: 'Strength', exercises: [
                        { id: 'e1', name: 'Ex 1', sets: 3, reps: '10', defaultWeight: 20 }
                    ]
                }
            ]
        };

        const updated = await service.updateExerciseWeightInRoutine(storedRoutine, 1, 0, 25);

        expect(updated.days[0].exercises[0].defaultWeight).toBe(25);
        expect(mockRepository.save).toHaveBeenCalled();
    });
});
