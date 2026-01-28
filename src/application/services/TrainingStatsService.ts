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
     * Calculate current training streak (consecutive days)
     */
    async getCurrentStreak(): Promise<number> {
        try {
            const history = await this.trackingRepository.getSessionsByDateRange(new Date(0), new Date());

            if (!history || history.length === 0) {
                return 0;
            }

            // Sort by date descending
            const sortedDates = history
                .map(session => new Date(session.date))
                .sort((a, b) => b.getTime() - a.getTime());

            // Get unique dates
            const uniqueDates = Array.from(new Set(
                sortedDates.map(date => date.toISOString().split('T')[0])
            )).map(dateStr => new Date(dateStr));

            if (uniqueDates.length === 0) return 0;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const mostRecent = new Date(uniqueDates[0]);
            mostRecent.setHours(0, 0, 0, 0);

            // Check if most recent workout was today or yesterday
            const daysDiff = Math.floor((today.getTime() - mostRecent.getTime()) / (1000 * 60 * 60 * 24));

            if (daysDiff > 1) {
                return 0; // Streak broken
            }

            let streak = 1;
            for (let i = 1; i < uniqueDates.length; i++) {
                const current = new Date(uniqueDates[i - 1]);
                const previous = new Date(uniqueDates[i]);
                current.setHours(0, 0, 0, 0);
                previous.setHours(0, 0, 0, 0);

                const diff = Math.floor((current.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24));

                if (diff === 1) {
                    streak++;
                } else {
                    break;
                }
            }

            return streak;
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
