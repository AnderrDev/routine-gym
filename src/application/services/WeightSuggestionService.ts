import { WeightHistoryEntry } from '../../domain/entities/ExerciseTracking';

export class WeightSuggestionService {
    /**
     * Suggests a weight for the next session based on Progressive Overload.
     * Algorithm:
     * 1. Get the last recorded session.
     * 2. If the last session was COMPLETED (all sets done): Increase weight by ~2.5kg (or custom step).
     * 3. If the last session was NOT COMPLETED: Maintain weight.
     * 4. If no history: Return undefined (or handled by UI as "Start with comfortable weight").
     */
    suggestWeight(history: WeightHistoryEntry[]): { weight: number; reason: 'increase' | 'maintain' | 'decrease' | 'new' } | null {
        if (!history || history.length === 0) {
            return null;
        }

        // Sort by date descending (newest first)
        const sortedHistory = [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const lastSession = sortedHistory[0];

        // If we don't know if it was completed (legacy data), assume maintain if it wasn't explicitly marked
        if (lastSession.completed === undefined) {
            return { weight: lastSession.weight, reason: 'maintain' };
        }

        if (lastSession.completed) {
            // PROGRESIVE OVERLOAD: Increase by 2.5kg (standard gym plate step)
            // Round to nearest 2.5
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
