import { WeightHistoryEntry } from '../../domain/entities/ExerciseTracking';
import { WeightProgressionService } from './WeightProgressionService';

export class WeightSuggestionService {
    private progressionService = new WeightProgressionService();

    /**
     * Suggests a weight for the next session based on Progressive Overload.
     * Enhanced Algorithm:
     * 1. Get the last recorded session.
     * 2. If repsPerSet data is available, use rep-based evaluation (new algorithm).
     * 3. Otherwise, fallback to boolean completion check (legacy).
     * 4. If no history: Return null.
     */
    suggestWeight(history: WeightHistoryEntry[]): { weight: number; reason: 'increase' | 'maintain' | 'decrease' | 'new' } | null {
        if (!history || history.length === 0) {
            return null;
        }

        // Sort by date descending (newest first)
        const sortedHistory = [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const lastSession = sortedHistory[0];

        // NEW: Check if we have repsPerSet data for enhanced evaluation
        if (lastSession.repsPerSet && lastSession.repsPerSet.length > 0 && lastSession.targetReps) {
            const evaluation = this.progressionService.evaluateRepAchievement(
                lastSession.repsPerSet,
                lastSession.targetReps
            );

            const newWeight = this.progressionService.calculateNewWeight(
                lastSession.weight,
                evaluation.status,
                2.5
            );

            return {
                weight: newWeight,
                reason: evaluation.status
            };
        }

        // LEGACY: Fallback to boolean completion check
        if (lastSession.completed === undefined) {
            return { weight: lastSession.weight, reason: 'maintain' };
        }

        if (lastSession.completed) {
            // PROGRESSIVE OVERLOAD: Increase by 2.5kg (standard gym plate step)
            const newWeight = this.roundToNearest(lastSession.weight + 2.5, 2.5);
            return { weight: newWeight, reason: 'increase' };
        } else {
            // FAILED REP: Maintain weight to build strength
            return { weight: lastSession.weight, reason: 'maintain' };
        }
    }

    private roundToNearest(value: number, step: number): number {
        return Math.round(value / step) * step;
    }
}
