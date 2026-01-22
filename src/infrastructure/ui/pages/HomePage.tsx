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
import { WeeklyView } from '../components/WeeklyView';
import { DailyView } from '../components/DailyView';
import { ExerciseInfoModal } from '../components/ExerciseInfoModal';
import { WeightStatsView } from '../components/WeightStatsView';
import { ExerciseWeightStatsModal } from '../components/ExerciseWeightStatsModal';
import type { PeriodStats } from '../../../application/services/WeightStatsService';
import type { ExerciseWeightStats } from '../../../application/services/WeightStatsService';
import { RoutineWizardModal } from '../components/RoutineWizardModal';
import { MobileLayout } from '../components/MobileLayout';
import { Plus, Zap, ChevronLeft, ChevronRight } from 'lucide-react';

type View = 'weekly' | 'daily';

export const HomePage = () => {
  const navigate = useNavigate();
  const [routine, setRoutine] = useState<WeeklyRoutine | null>(null);
  const [tracking, setTracking] = useState<RoutineTracking | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);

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

  const [minDate, setMinDate] = useState<Date | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);

      // Cargar historial para establecer límites
      try {
        const history = await routineService.loadHistory();
        if (history && history.length > 0) {
          // Encontrar la fecha más antigua
          const dates = history.map((h: any) => new Date(h.date).getTime());
          const earliest = new Date(Math.min(...dates));
          earliest.setHours(0, 0, 0, 0); // Normalizar

          // Ajustar al lunes de esa semana
          const day = earliest.getDay();
          const diff = earliest.getDate() - day + (day === 0 ? -6 : 1);
          earliest.setDate(diff);

          setMinDate(earliest);
        }
      } catch (err) {
        console.error('Error loading history bounds:', err);
      }

      // Cargar rutina
      const savedRoutine = await routineService.loadRoutine();

      if (savedRoutine) {
        setRoutine(savedRoutine);
        // Cargar tracking pasando la fecha actual para filtrar por semana
        const savedTracking = await routineService.loadTracking(savedRoutine, currentDate);
        setTracking(savedTracking);
      } else {
        setRoutine(null);
        console.log('No routine found in API for current user. Purely remote architecture.');
      }
      setIsLoading(false);
    };
    loadData();
  }, [currentDate]);

  const getStartOfWeek = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const handlePrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const canGoBack = () => {
    if (!minDate) return false;
    const currentStart = getStartOfWeek(currentDate);
    return currentStart.getTime() > minDate.getTime();
  };

  const getWeekRange = () => {
    const start = getStartOfWeek(currentDate);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);

    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
    return `${start.toLocaleDateString('es-ES', options)} - ${end.toLocaleDateString('es-ES', options)}`;
  };
  const handleDayClick = (dayNumber: number) => {
    setSelectedDayNumber(dayNumber);
    setCurrentView('daily');
  };

  const handleBack = () => {
    setCurrentView('weekly');
    setSelectedDayNumber(null);
  };

  const handleToggleExercise = async (dayNumber: number, exerciseIndex: number) => {
    if (!routine) return;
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
    if (!routine || weight === undefined) return;
    try {
      // Update weight in routine (persists permanently)
      const updatedRoutine = await routineService.updateExerciseWeightInRoutine(
        routine,
        dayNumber,
        exerciseIndex,
        weight
      );
      // Update local routine state
      setRoutine(updatedRoutine);

      // Reload tracking to ensure consistency
      const refreshedTracking = await routineService.loadTracking(updatedRoutine, currentDate);
      setTracking(refreshedTracking);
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

  const handleToggleSet = async (dayNumber: number, exerciseIndex: number, setIndex: number, reps?: number) => {
    if (!routine) return;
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
        exercise.sets,
        reps
      );
      // Forzar actualización del estado con una nueva referencia
      setTracking({ ...updatedTracking });
    } catch (error) {
      console.error('Error al actualizar serie:', error);
    }
  };

  const handleGenerateRoutine = async (config: { trainingDays: number; goal: string; experienceLevel: string }) => {
    if (!user?.id) return;
    setIsGenerating(true);
    try {
      const suggestedRoutine = await routineService.generateRoutine(user.id, config);
      setRoutine(suggestedRoutine);
      setTracking(null);
    } catch (error) {
      console.error('Error al generar rutina:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCloseStats = () => {
    setIsStatsModalOpen(false);
    setCurrentStats(null);
  };

  const handleShowExerciseStats = async (exerciseName: string) => {
    if (!routine) return;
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
    if (isStatsModalOpen && tracking && currentStats?.period && routine) {
      const stats = weightStatsService.getPeriodStats(routine, tracking, currentStats.period);
      // Solo actualizar si el contenido es realmente diferente o es la primera carga
      setCurrentStats(stats);
    }
    // Eliminamos currentStats de las dependencias para evitar el loop infinito
  }, [tracking, isStatsModalOpen, routine]);

  // Actualizar estadísticas del ejercicio cuando cambia el tracking
  useEffect(() => {
    if (isExerciseStatsModalOpen && tracking && selectedExerciseForStats && routine) {
      const stats = weightStatsService.getExerciseStats(routine, tracking, selectedExerciseForStats);
      setExerciseStats(stats);
    }
  }, [tracking, isExerciseStatsModalOpen, selectedExerciseForStats, routine]);

  const selectedDay = (selectedDayNumber && routine)
    ? routineService.getDayByNumber(routine, selectedDayNumber)
    : null;

  const authService = new AuthService();
  const user = authService.getCurrentUser();
  return (
    <MobileLayout>
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-black italic tracking-tighter text-white">
            HOLA, <span className="text-gym-accent">{user?.name?.split(' ')[0].toUpperCase() || 'GUERRERO'}</span>
          </h1>
          <p className="text-xs text-gym-text-secondary font-medium tracking-wide">
            {routine ? routine.name : 'Sin plan activo'}
          </p>
        </div>
      </div>

      {/* Week Navigation - Centered & Premium */}
      {routine && (
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-4 bg-gym-card/40 backdrop-blur-md px-4 py-2 rounded-2xl border border-gym-border/30 shadow-lg">
            <button
              onClick={handlePrevWeek}
              disabled={!canGoBack()}
              className={`p-1.5 rounded-full transition-all ${canGoBack()
                ? 'hover:bg-gym-border text-white'
                : 'text-gym-border cursor-not-allowed opacity-30'
                }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold text-white tabular-nums tracking-wide px-2 min-w-[100px] text-center">
              {getWeekRange()}
            </span>
            <button
              onClick={handleNextWeek}
              className={`p-1.5 rounded-full transition-all ${new Date(currentDate).setDate(new Date(currentDate).getDate() + 7) <= new Date().getTime() + 86400000
                ? 'hover:bg-gym-border text-white'
                : 'text-gym-border cursor-not-allowed opacity-30'
                }`}
              disabled={new Date(currentDate).setDate(new Date(currentDate).getDate() + 7) > new Date().getTime() + 86400000}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-gym-accent border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gym-text-secondary font-bold uppercase tracking-widest text-[10px]">Sincronizando...</p>
        </div>
      ) : !routine ? (
        <div className="flex flex-col items-center justify-center min-h-[65vh] px-4 animate-in fade-in zoom-in-95 duration-500">
          <div className="w-full bg-gradient-to-br from-gym-dark to-gym-card border border-gym-border/50 rounded-3xl p-8 text-center space-y-8 relative overflow-hidden shadow-2xl">
            {/* Decorative background elements */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gym-accent to-transparent opacity-50" />
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-gym-accent/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl" />

            <div className="relative">
              <div className="w-24 h-24 mx-auto bg-gym-accent/10 rounded-[2rem] flex items-center justify-center mb-6 border border-gym-accent/20 shadow-[0_0_30px_-10px_rgba(228,253,60,0.3)] rotate-3 hover:rotate-0 transition-transform duration-500">
                <Zap className="w-12 h-12 text-gym-accent drop-shadow-lg" />
              </div>

              <h2 className="text-3xl font-black text-white italic tracking-tighter mb-3">
                TU CAMINO<br />EMPIEZA AQUÍ
              </h2>
              <p className="text-sm text-gym-text-secondary leading-relaxed max-w-[260px] mx-auto font-medium">
                No tienes una rutina activa. Deja que la IA diseñe el plan perfecto para ti.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={() => setIsWizardOpen(true)}
                disabled={isGenerating}
                className="w-full bg-gym-accent hover:bg-gym-accent-secondary text-black font-black py-4 rounded-xl transition-all shadow-[0_4px_20px_-5px_rgba(228,253,60,0.4)] flex items-center justify-center gap-2 active:scale-[0.98] text-sm uppercase tracking-wider relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                <span className="relative">✨ Generar Rutina Inteligente</span>
              </button>

              <button
                onClick={() => navigate('/builder', { state: { mode: 'create' } })}
                className="w-full bg-white/5 border border-white/10 text-white font-bold py-3.5 rounded-xl hover:bg-white/10 transition-all flex items-center justify-center gap-2 active:scale-[0.98] text-xs uppercase tracking-wide"
              >
                <Plus className="w-4 h-4" />
                Crear Manualmente
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {currentView === 'weekly' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <WeeklyView
                routine={routine}
                tracking={tracking}
                onDayClick={handleDayClick}
                routineService={routineService}
              />
            </div>
          )}
          {currentView === 'daily' && selectedDay && (
            <div className="animate-in fade-in slide-in-from-right-8 duration-300">
              <DailyView
                day={selectedDay}
                routine={routine}
                tracking={tracking}
                routineService={routineService}
                onBack={handleBack}

                onToggleExercise={handleToggleExercise}
                onWeightChange={handleWeightChange}
                onShowExerciseInfo={handleShowExerciseInfo}
                onShowExerciseStats={handleShowExerciseStats}
                onToggleSet={handleToggleSet}
              />
            </div>
          )}
        </>
      )}

      {/* Modals remain the same */}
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

      <RoutineWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onGenerate={handleGenerateRoutine}
        initialData={{
          goal: user?.goal || undefined,
          experienceLevel: user?.experienceLevel || undefined
        }}
      />


    </MobileLayout>
  );
};
