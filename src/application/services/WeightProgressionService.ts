/**
 * Service to evaluate rep achievement and determine weight progression
 */
export class WeightProgressionService {
    /**
     * Parses target reps string (e.g., "8-12" or "10") and returns min/max
     */
    private parseTargetReps(targetReps: string): { min: number; max: number } {
        const match = targetReps.match(/(\d+)(?:-(\d+))?/);
        if (!match) return { min: 0, max: 0 };

        const min = parseInt(match[1], 10);
        const max = match[2] ? parseInt(match[2], 10) : min;

        return { min, max };
    }

    /**
     * Evaluates a single set's performance
     */
    private evaluateSet(actualReps: number, targetMin: number, targetMax: number): 'exceeded' | 'achieved' | 'failed' {
        if (actualReps >= targetMax) return 'exceeded';
        if (actualReps >= targetMin) return 'achieved';
        return 'failed';
    }

    /**
     * Evaluates overall rep achievement across all sets
     * Returns recommendation for weight adjustment
     */
    evaluateRepAchievement(
        repsPerSet: number[],
        targetReps: string
    ): { status: 'increase' | 'maintain' | 'decrease'; reason: string; score: number } {
        if (!repsPerSet || repsPerSet.length === 0) {
            return { status: 'maintain', reason: 'No rep data available', score: 0 };
        }

        const { min, max } = this.parseTargetReps(targetReps);
        if (min === 0) {
            return { status: 'maintain', reason: 'Invalid target reps format', score: 0 };
        }

        // Evaluate each set
        const evaluations = repsPerSet.map(reps => this.evaluateSet(reps, min, max));

        const exceededCount = evaluations.filter(e => e === 'exceeded').length;
        const achievedCount = evaluations.filter(e => e === 'achieved').length;
        const failedCount = evaluations.filter(e => e === 'failed').length;
        const totalSets = evaluations.length;

        // Calculate achievement score (0-100)
        const score = Math.round(((exceededCount * 2 + achievedCount) / (totalSets * 2)) * 100);

        // Decision logic
        // All sets exceeded or achieved with majority exceeded -> INCREASE
        if (failedCount === 0 && exceededCount >= totalSets / 2) {
            return {
                status: 'increase',
                reason: `Todas las series completadas, ${exceededCount} superaron el objetivo`,
                score
            };
        }

        // All sets achieved (within range) -> MAINTAIN or small increase
        if (failedCount === 0 && achievedCount === totalSets) {
            return {
                status: 'maintain',
                reason: 'Todas las series en rango objetivo, construye consistencia',
                score
            };
        }

        // Most sets achieved (>= 70%) -> MAINTAIN
        if ((achievedCount + exceededCount) >= totalSets * 0.7) {
            return {
                status: 'maintain',
                reason: `${achievedCount + exceededCount}/${totalSets} series logradas`,
                score
            };
        }

        // Most sets failed (> 50%) -> DECREASE
        if (failedCount > totalSets / 2) {
            return {
                status: 'decrease',
                reason: `${failedCount}/${totalSets} series fallidas, considera reducir peso`,
                score
            };
        }

        // Default: maintain
        return {
            status: 'maintain',
            reason: 'Rendimiento mixto, mantén el peso actual',
            score
        };
    }

    /**
     * Calculates the new suggested weight based on evaluation
     */
    calculateNewWeight(
        currentWeight: number,
        status: 'increase' | 'maintain' | 'decrease',
        step: number = 2.5
    ): number {
        switch (status) {
            case 'increase':
                return this.roundToNearest(currentWeight + step, step);
            case 'decrease':
                return this.roundToNearest(Math.max(0, currentWeight - step), step);
            case 'maintain':
            default:
                return currentWeight;
        }
    }

    private roundToNearest(value: number, step: number): number {
        return Math.round(value / step) * step;
    }
}
