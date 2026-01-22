import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { WeeklyRoutine } from '../../../domain/entities/WeeklyRoutine';
import { RoutineTracking } from '../../../domain/entities/ExerciseTracking';
import { ExerciseInfo } from '../../../domain/entities/ExerciseInfo';
import { RoutineService } from '../../../application/services/RoutineService';
import { ExerciseInfoService } from '../../../application/services/ExerciseInfoService';
import { WeightStatsService } from '../../../application/services/WeightStatsService';
import { NestApiRoutineRepository } from '../../api/NestApiRoutineRepository';
import { NestApiTrackingRepository } from '../../api/NestApiTrackingRepository';
import { WgerExerciseApiRepository } from '../../api/WgerExerciseApiRepository';
import { AuthService } from '../../../application/services/AuthService';
import { defaultRoutine } from '../../../shared/constants/defaultRoutine';
import { WeeklyView } from '../components/WeeklyView';
import { DailyView } from '../components/DailyView';
import { ExerciseInfoModal } from '../components/ExerciseInfoModal';
import { WeightStatsView } from '../components/WeightStatsView';
import { ExerciseWeightStatsModal } from '../components/ExerciseWeightStatsModal';
import type { PeriodStats } from '../../../application/services/WeightStatsService';
import type { ExerciseWeightStats } from '../../../application/services/WeightStatsService';

type View = 'weekly' | 'daily';

export const HomePage = () => {
  const navigate = useNavigate();
  const [routine, setRoutine] = useState<WeeklyRoutine>(defaultRoutine);
  const [tracking, setTracking] = useState<RoutineTracking | null>(null);
  const [currentView, setCurrentView] = useState<View>('weekly');
  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);
  const [exerciseInfo, setExerciseInfo] = useState<ExerciseInfo | null>(null);
  const [selectedExerciseName, setSelectedExerciseName] = useState<string>('');
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);
  const [isStatsModalOpen, setIsStatsModalOpen] = useState(false);
  const [currentStats, setCurrentStats] = useState<PeriodStats | null>(null);
  const [isExerciseStatsModalOpen, setIsExerciseStatsModalOpen] = useState(false);
  const [selectedExerciseForStats, setSelectedExerciseForStats] = useState<string>('');
  const [exerciseStats, setExerciseStats] = useState<ExerciseWeightStats | null>(null);

  const repository = new NestApiRoutineRepository();
  const trackingRepository = new NestApiTrackingRepository();
  const routineService = new RoutineService(repository, trackingRepository);
  const exerciseApiRepository = new WgerExerciseApiRepository();
  const exerciseInfoService = new ExerciseInfoService(exerciseApiRepository);
  const weightStatsService = new WeightStatsService();

  useEffect(() => {
    const loadData = async () => {
      // Cargar rutina
      const savedRoutine = await routineService.loadRoutine();
      if (savedRoutine) {
        setRoutine(savedRoutine);
      } else {
        // Guardar rutina por defecto
        await routineService.saveRoutine(defaultRoutine);
      }

      // Cargar tracking
      const savedTracking = await routineService.loadTracking();
      setTracking(savedTracking);
    };
    loadData();
  }, []);

  const handleDayClick = (dayNumber: number) => {
    setSelectedDayNumber(dayNumber);
    setCurrentView('daily');
  };

  const handleBack = () => {
    setCurrentView('weekly');
    setSelectedDayNumber(null);
  };

  const handleNavigateDay = (dayNumber: number) => {
    setSelectedDayNumber(dayNumber);
  };

  const handleToggleExercise = async (dayNumber: number, exerciseIndex: number) => {
    try {
      const updatedTracking = await routineService.toggleExerciseTracking(
        routine,
        tracking,
        dayNumber,
        exerciseIndex
      );
      // Forzar actualización del estado con una nueva referencia
      setTracking({ ...updatedTracking });
    } catch (error) {
      console.error('Error al actualizar tracking:', error);
    }
  };

  const handleWeightChange = async (dayNumber: number, exerciseIndex: number, weight: number | undefined) => {
    try {
      const updatedTracking = await routineService.updateExerciseWeight(
        routine,
        tracking,
        dayNumber,
        exerciseIndex,
        weight
      );
      // Forzar actualización del estado con una nueva referencia
      setTracking({ ...updatedTracking });
    } catch (error) {
      console.error('Error al actualizar peso:', error);
    }
  };

  const handleShowExerciseInfo = async (exerciseName: string) => {
    setSelectedExerciseName(exerciseName);
    setIsInfoModalOpen(true);
    setIsLoadingInfo(true);
    setExerciseInfo(null);

    try {
      const info = await exerciseInfoService.getExerciseInfo(exerciseName);
      setExerciseInfo(info);
    } catch (error) {
      console.error('Error al obtener información del ejercicio:', error);
    } finally {
      setIsLoadingInfo(false);
    }
  };

  const handleCloseInfoModal = () => {
    setIsInfoModalOpen(false);
    setExerciseInfo(null);
    setSelectedExerciseName('');
  };

  const handleToggleSet = async (dayNumber: number, exerciseIndex: number, setIndex: number) => {
    try {
      const selectedDay = routineService.getDayByNumber(routine, dayNumber);
      if (!selectedDay) return;

      const exercise = selectedDay.exercises[exerciseIndex];
      if (!exercise) return;

      const updatedTracking = await routineService.toggleSet(
        routine,
        tracking,
        dayNumber,
        exerciseIndex,
        setIndex,
        exercise.sets
      );
      // Forzar actualización del estado con una nueva referencia
      setTracking({ ...updatedTracking });
    } catch (error) {
      console.error('Error al actualizar serie:', error);
    }
  };

  const handleCloseStats = () => {
    setIsStatsModalOpen(false);
    setCurrentStats(null);
  };

  const handleShowExerciseStats = async (exerciseName: string) => {
    setSelectedExerciseForStats(exerciseName);
    setIsExerciseStatsModalOpen(true);
    const stats = weightStatsService.getExerciseStats(routine, tracking, exerciseName);
    setExerciseStats(stats);
  };

  const handleCloseExerciseStats = () => {
    setIsExerciseStatsModalOpen(false);
    setSelectedExerciseForStats('');
    setExerciseStats(null);
  };

  // Actualizar estadísticas cuando cambia el tracking
  useEffect(() => {
    if (isStatsModalOpen && tracking && currentStats) {
      const stats = weightStatsService.getPeriodStats(routine, tracking, currentStats.period);
      setCurrentStats(stats);
    }
  }, [tracking, isStatsModalOpen, routine, currentStats]);

  // Actualizar estadísticas del ejercicio cuando cambia el tracking
  useEffect(() => {
    if (isExerciseStatsModalOpen && tracking && selectedExerciseForStats) {
      const stats = weightStatsService.getExerciseStats(routine, tracking, selectedExerciseForStats);
      setExerciseStats(stats);
    }
  }, [tracking, isExerciseStatsModalOpen, selectedExerciseForStats, routine]);

  const selectedDay = selectedDayNumber
    ? routineService.getDayByNumber(routine, selectedDayNumber)
    : null;

  const authService = new AuthService();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/auth', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gym-dark py-3 sm:py-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[40%] h-[40%] bg-gym-accent/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 mb-10 relative z-10">
        <div className="bg-gym-card/30 backdrop-blur-md border border-gym-border/50 rounded-[2rem] p-6 flex flex-col sm:flex-row justify-between items-center gap-6 shadow-xl">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-gradient-to-br from-gym-accent to-gym-accent-secondary rounded-2xl flex items-center justify-center shadow-lg shadow-gym-accent/20">
              <span className="text-white font-black text-2xl">{user?.name?.charAt(0).toUpperCase() || 'G'}</span>
            </div>
            <div>
              <h2 className="text-white font-black text-2xl tracking-tight leading-none">
                HOLA, <span className="text-gym-accent-secondary">{user?.name?.split(' ')[0].toUpperCase() || 'GUERRERO'}</span>
              </h2>
              <div className="flex gap-3 text-[10px] text-gym-text-secondary font-black uppercase mt-2 tracking-widest">
                <span className="bg-gym-dark/50 px-2 py-1 rounded-md border border-gym-border">{user?.age || '--'} AÑOS</span>
                <span className="bg-gym-dark/50 px-2 py-1 rounded-md border border-gym-border">{user?.height || '--'} CM</span>
                <span className="bg-gym-dark/50 px-2 py-1 rounded-md border border-gym-border">{user?.weight || '--'} KG</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end mr-4">
              <span className="text-white font-bold text-sm tracking-tighter">PREMIUM MEMBER</span>
              <span className="text-gym-accent text-[10px] font-black uppercase tracking-widest">Team Alpha</span>
            </div>
            <button
              onClick={handleLogout}
              className="bg-gym-dark hover:bg-gym-accent transition-all text-white border border-gym-border hover:border-gym-accent px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-black/20"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      {currentView === 'weekly' ? (
        <WeeklyView
          routine={routine}
          tracking={tracking}
          onDayClick={handleDayClick}
          routineService={routineService}
        />
      ) : selectedDay ? (
        <DailyView
          day={selectedDay}
          routine={routine}
          tracking={tracking}
          routineService={routineService}
          onBack={handleBack}
          onNavigateDay={handleNavigateDay}
          onToggleExercise={handleToggleExercise}
          onWeightChange={handleWeightChange}
          onShowExerciseInfo={handleShowExerciseInfo}
          onShowExerciseStats={handleShowExerciseStats}
          onToggleSet={handleToggleSet}
        />
      ) : null}

      <ExerciseInfoModal
        exerciseInfo={exerciseInfo}
        exerciseName={selectedExerciseName}
        isOpen={isInfoModalOpen}
        isLoading={isLoadingInfo}
        onClose={handleCloseInfoModal}
      />

      {isStatsModalOpen && currentStats && (
        <WeightStatsView
          stats={currentStats}
          onClose={handleCloseStats}
        />
      )}

      {isExerciseStatsModalOpen && (
        <ExerciseWeightStatsModal
          exerciseName={selectedExerciseForStats}
          stats={exerciseStats}
          isOpen={isExerciseStatsModalOpen}
          onClose={handleCloseExerciseStats}
        />
      )}
    </div>
  );
};

