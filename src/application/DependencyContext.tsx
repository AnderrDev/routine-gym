import React, { createContext, useContext } from 'react';
import { RoutineService } from './services/RoutineService';
import { TrackingService } from './services/TrackingService';
import { ExerciseInfoService } from './services/ExerciseInfoService';
import { WeightStatsService } from './services/WeightStatsService';
import { DexieRoutineRepository } from '../infrastructure/persistence/DexieRoutineRepository';
import { DexieTrackingRepository } from '../infrastructure/persistence/DexieTrackingRepository';
import { WgerExerciseApiRepository } from '../infrastructure/api/WgerExerciseApiRepository';

// Define the shape of our dependency container
interface Dependencies {
    routineService: RoutineService;
    trackingService: TrackingService;
    exerciseInfoService: ExerciseInfoService;
    weightStatsService: WeightStatsService;
}

// Create the context
const DependencyContext = createContext<Dependencies | null>(null);

// Initialize Repositories (Singletons)
const routineRepository = new DexieRoutineRepository();
const trackingRepository = new DexieTrackingRepository();
const exerciseApiRepository = new WgerExerciseApiRepository();

// Initialize Services (Singletons)
const routineService = new RoutineService(routineRepository);
const trackingService = new TrackingService(trackingRepository);
const exerciseInfoService = new ExerciseInfoService(exerciseApiRepository);
const weightStatsService = new WeightStatsService();

export const DependencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const dependencies: Dependencies = {
        routineService,
        trackingService,
        exerciseInfoService,
        weightStatsService,
    };

    return (
        <DependencyContext.Provider value={dependencies}>
            {children}
        </DependencyContext.Provider>
    );
};

export const useDependencies = () => {
    const context = useContext(DependencyContext);
    if (!context) {
        throw new Error('useDependencies must be used within a DependencyProvider');
    }
    return context;
};
