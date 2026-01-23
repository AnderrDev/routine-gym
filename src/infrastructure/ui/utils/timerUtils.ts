/**
 * Get the maximum target reps from a reps string (e.g., "6-8" returns 8, "10" returns 10)
 */
export const getTargetReps = (repsString: string): number => {
    // Match all numbers in the string
    const matches = repsString.match(/\d+/g);
    if (!matches || matches.length === 0) return 8; // Default to 8 if no match

    // If there are multiple numbers (e.g., "6-8"), return the maximum
    if (matches.length > 1) {
        return Math.max(...matches.map(n => parseInt(n, 10)));
    }

    // Single number, return it
    return parseInt(matches[0], 10);
};

export const getRestTime = (repsString: string): number => {
    const reps = getTargetReps(repsString);

    if (reps === 0) return 60; // Default or Parse Error
    if (reps < 6) return 180; // Strength: 3 mins
    if (reps < 13) return 90; // Hypertrophy: 1.5 mins
    return 45; // Endurance: 45 secs
};

export const notifyTimerComplete = (exerciseName: string, setIndex: number) => {
    // 1. Browser Notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Descanso Completado', {
            body: `${exerciseName}: Serie ${setIndex + 1} lista para comenzar!`,
            // icon: '/icon.png' // We can add this later if we have an icon
        });
    }

    // 2. Audio Beep (Using Web Audio API for better compatibility and no asset dependencies)
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
            const ctx = new AudioContext();

            // Simple double beep
            const playBeep = (startTime: number) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, startTime); // A5

                gain.gain.setValueAtTime(0.3, startTime);
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.1);

                osc.start(startTime);
                osc.stop(startTime + 0.1);
            };

            playBeep(ctx.currentTime);
            playBeep(ctx.currentTime + 0.2);
        }
    } catch (e) {
        console.error('Audio play failed', e);
    }
};
