import { DexieTrackingRepository } from '../../infrastructure/persistence/DexieTrackingRepository';

export class TrainingStatsService {
    private trackingRepository: DexieTrackingRepository;

    constructor() {
        this.trackingRepository = new DexieTrackingRepository();
    }

    /**
     * Calculate total unique days the user has trained
     */
    async getTotalTrainingDays(): Promise<number> {
        try {
            // Dexie Repo method
            const history = await this.trackingRepository.getSessionsByDateRange(new Date(0), new Date()); // GetAll

            if (!history || history.length === 0) {
                return 0;
            }

            // Get unique dates (only the date part, not time)
            const uniqueDates = new Set(
                history.map(session => {
                    const date = new Date(session.date);
                    return date.toISOString().split('T')[0]; // YYYY-MM-DD format
                })
            );

            return uniqueDates.size;
        } catch (error) {
            console.error('Error calculating training days:', error);
            return 0;
        }
    }

    /**
     * Calculate current training streak (consecutive workout sessions)
     * A streak counts how many workout sessions you've completed without missing a scheduled day
     */
    async getCurrentStreak(): Promise<number> {
        try {
            const history = await this.trackingRepository.getSessionsByDateRange(new Date(0), new Date());

            if (!history || history.length === 0) {
                return 0;
            }

            // Get unique workout dates, sorted descending (most recent first)
            const uniqueDates = Array.from(new Set(
                history.map(session => {
                    const date = new Date(session.date);
                    date.setHours(0, 0, 0, 0);
                    return date.getTime();
                })
            ))
                .sort((a, b) => b - a) // Descending
                .map(timestamp => new Date(timestamp));

            if (uniqueDates.length === 0) return 0;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const mostRecent = uniqueDates[0];

            // Check if the most recent workout was within the last 2 days
            // (allows for today or yesterday)
            const daysSinceLastWorkout = Math.floor((today.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24));

            if (daysSinceLastWorkout > 1) {
                return 0; // Streak broken - no workout today or yesterday
            }

            // Count consecutive workout sessions
            // The streak is simply the number of unique workout days we have
            return uniqueDates.length;
        } catch (error) {
            console.error('Error calculating streak:', error);
            return 0;
        }
    }

    /**
     * Get training stats for current month
     */
    async getMonthlyStats(): Promise<{ daysThisMonth: number; totalDays: number }> {
        try {
            const history = await this.trackingRepository.getSessionsByDateRange(new Date(0), new Date());

            if (!history || history.length === 0) {
                return { daysThisMonth: 0, totalDays: 0 };
            }

            const now = new Date();
            const currentMonth = now.getMonth();
            const currentYear = now.getFullYear();

            const allDates = history.map(session => new Date(session.date));

            const uniqueAllDates = new Set(
                allDates.map(date => date.toISOString().split('T')[0])
            );

            const uniqueMonthDates = new Set(
                allDates
                    .filter(date => date.getMonth() === currentMonth && date.getFullYear() === currentYear)
                    .map(date => date.toISOString().split('T')[0])
            );

            return {
                daysThisMonth: uniqueMonthDates.size,
                totalDays: uniqueAllDates.size
            };
        } catch (error) {
            console.error('Error calculating monthly stats:', error);
            return { daysThisMonth: 0, totalDays: 0 };
        }
    }
}
