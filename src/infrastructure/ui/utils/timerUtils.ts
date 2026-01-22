export const getTargetReps = (repsString: string): number => {
    const match = repsString.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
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
