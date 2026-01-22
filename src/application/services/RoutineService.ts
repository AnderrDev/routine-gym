import { WeeklyRoutine } from '../../domain/entities/WeeklyRoutine';
import { RoutineRepository } from '../../domain/ports/RoutineRepository';
import { RoutineTracking, ExerciseTracking } from '../../domain/entities/ExerciseTracking';
import { TrackingRepository } from '../../domain/ports/TrackingRepository';

export class RoutineService {
  constructor(
    private repository: RoutineRepository,
    private trackingRepository: TrackingRepository
  ) { }

  async saveRoutine(routine: WeeklyRoutine): Promise<void> {
    await this.repository.save(routine);
  }

  async loadRoutine(): Promise<WeeklyRoutine | null> {
    return await this.repository.load();
  }

  async generateRoutine(userId: string, config?: { trainingDays: number; goal: string; experienceLevel: string }): Promise<WeeklyRoutine> {
    const routine = await this.repository.generate(userId, config);
    await this.repository.save(routine);
    return routine;
  }

  async deleteRoutine(routineId: string): Promise<void> {
    await this.repository.delete(routineId);
  }

  async updateExerciseWeightInRoutine(
    routine: WeeklyRoutine,
    dayNumber: number,
    exerciseIndex: number,
    weight: number
  ): Promise<WeeklyRoutine> {
    // Create a deep copy of the routine
    const updatedRoutine: WeeklyRoutine = JSON.parse(JSON.stringify(routine));

    // Find the day
    const day = updatedRoutine.days.find(d => d.dayNumber === dayNumber);
    if (!day) {
      throw new Error(`Day ${dayNumber} not found in routine`);
    }

    // Update the exercise weight
    if (exerciseIndex >= 0 && exerciseIndex < day.exercises.length) {
      day.exercises[exerciseIndex].defaultWeight = weight;
    } else {
      throw new Error(`Exercise index ${exerciseIndex} out of bounds`);
    }

    // Save the updated routine
    await this.repository.save(updatedRoutine);

    return updatedRoutine;
  }

  getDayByNumber(routine: WeeklyRoutine, dayNumber: number) {
    return routine.days.find(day => day.dayNumber === dayNumber);
  }

  getCurrentDayNumber(): number {
    const today = new Date().getDay();
    // Convertir domingo (0) a 7, y ajustar para que lunes sea 1
    return today === 0 ? 7 : today;
  }

  // Tracking methods
  async saveTracking(tracking: RoutineTracking, modifiedDayId?: string): Promise<void> {
    await this.trackingRepository.save(tracking, modifiedDayId);
  }

  async loadTracking(routine: WeeklyRoutine, date?: Date): Promise<RoutineTracking | null> {
    const tracking = await this.trackingRepository.load(date);
    if (!tracking) return null;

    // Hidratar el exerciseIndex y el estado completado basado en la rutina actual
    tracking.days.forEach(dayTracking => {
      const routineDay = routine.days.find(d => d.dayNumber === dayTracking.dayNumber || d.id === dayTracking.id);
      if (routineDay) {
        dayTracking.exercises.forEach(exTracking => {
          if (exTracking.id) {
            const index = routineDay.exercises.findIndex(e => e.id === exTracking.id);
            if (index !== -1) {
              exTracking.exerciseIndex = index;
              const exercise = routineDay.exercises[index];

              // Recalcular si está completado basado en las series registradas
              if (exTracking.completedSets) {
                const totalSets = exercise.sets;
                const allSetsCompleted = exTracking.completedSets.slice(0, totalSets).every(set => set === true);
                exTracking.completed = allSetsCompleted && exTracking.completedSets.length >= totalSets;

                if (exTracking.completed && !exTracking.completedAt) {
                  exTracking.completedAt = new Date().toISOString();
                }
              }
            }
          }
        });
      }
    });

    return tracking;
  }

  async loadHistory(): Promise<any[]> {
    return await this.trackingRepository.loadHistory();
  }

  async toggleExerciseTracking(
    routine: WeeklyRoutine,
    currentTracking: RoutineTracking | null,
    dayNumber: number,
    exerciseIndex: number
  ): Promise<RoutineTracking> {
    // Obtener el ejercicio para saber cuántas series tiene
    const day = this.getDayByNumber(routine, dayNumber);
    if (!day) {
      throw new Error('Día no encontrado');
    }
    const exercise = day.exercises[exerciseIndex];
    if (!exercise) {
      throw new Error('Ejercicio no encontrado');
    }
    const totalSets = exercise.sets;

    // Crear una copia profunda del tracking para evitar mutaciones
    const baseTracking = currentTracking || this.initializeTracking(routine);
    const tracking: RoutineTracking = JSON.parse(JSON.stringify(baseTracking));

    // Buscar o crear el día
    let dayTracking = tracking.days.find(d => d.dayNumber === dayNumber);

    if (!dayTracking) {
      dayTracking = {
        dayNumber,
        exercises: [],
      };
      tracking.days.push(dayTracking);
    }

    // Buscar el ejercicio existente
    const existingIndex = dayTracking.exercises.findIndex(
      e => e.exerciseIndex === exerciseIndex
    );

    let exerciseTracking: ExerciseTracking;
    if (existingIndex >= 0) {
      // Si existe, toggle el estado
      const currentCompleted = dayTracking.exercises[existingIndex].completed;
      const newCompleted = !currentCompleted;

      // Para finishers, no crear tracking de series
      const completedSets = exercise.isFinisher
        ? undefined
        : new Array(totalSets).fill(newCompleted);

      exerciseTracking = {
        ...dayTracking.exercises[existingIndex],
        id: exercise.id, // Asegurar ID
        dayNumber,
        exerciseIndex,
        completed: newCompleted,
        completedAt: newCompleted ? new Date().toISOString() : undefined,
        completedSets: completedSets,
      };

      dayTracking.exercises[existingIndex] = exerciseTracking;
    } else {
      // Si no existe, crear nuevo con estado completado
      // Para finishers, no crear tracking de series
      const completedSets = exercise.isFinisher
        ? undefined
        : new Array(totalSets).fill(true);
      exerciseTracking = {
        id: exercise.id, // Copiar ID de la base de datos
        dayNumber,
        exerciseIndex,
        completed: true,
        completedAt: new Date().toISOString(),
        completedSets: completedSets,
        reps: this.parseReps(exercise.reps), // Establecer reps por defecto
      };
      dayTracking.exercises.push(exerciseTracking);
    }

    await this.saveTracking(tracking, dayTracking?.id || day?.id);
    return tracking;
  }

  initializeTracking(routine: WeeklyRoutine): RoutineTracking {
    return {
      days: routine.days.map(day => ({
        dayNumber: day.dayNumber,
        exercises: [],
      })),
    };
  }

  isExerciseCompleted(
    tracking: RoutineTracking | null,
    dayNumber: number,
    exerciseIndex: number
  ): boolean {
    if (!tracking) return false;

    const dayTracking = tracking.days.find(d => d.dayNumber === dayNumber);
    if (!dayTracking) return false;

    const exerciseTracking = dayTracking.exercises.find(
      e => e.exerciseIndex === exerciseIndex
    );

    return exerciseTracking?.completed || false;
  }

  getDayProgress(
    routine: WeeklyRoutine,
    tracking: RoutineTracking | null,
    dayNumber: number
  ): { completed: number; total: number; percentage: number } {
    const day = this.getDayByNumber(routine, dayNumber);
    if (!day) {
      return { completed: 0, total: 0, percentage: 0 };
    }

    // Excluir finishers del cálculo de progreso
    const nonFinisherExercises = day.exercises.filter(ex => !ex.isFinisher);
    const totalExercises = nonFinisherExercises.length;

    if (totalExercises === 0) {
      return { completed: 0, total: 0, percentage: 0 };
    }

    if (!tracking) {
      return { completed: 0, total: totalExercises, percentage: 0 };
    }

    const dayTracking = tracking.days.find(d => d.dayNumber === dayNumber);
    if (!dayTracking) {
      return { completed: 0, total: totalExercises, percentage: 0 };
    }

    // Contar solo ejercicios no finisher completados
    const completed = nonFinisherExercises.filter((exercise) => {
      const exerciseIndex = day.exercises.findIndex(ex => ex === exercise);
      if (exerciseIndex === -1) return false;
      const exerciseTracking = dayTracking.exercises.find(
        e => e.exerciseIndex === exerciseIndex
      );
      return exerciseTracking?.completed || false;
    }).length;

    const percentage = Math.round((completed / totalExercises) * 100);

    return { completed, total: totalExercises, percentage };
  }

  isDayFullyCompleted(
    routine: WeeklyRoutine,
    tracking: RoutineTracking | null,
    dayNumber: number
  ): boolean {
    const day = this.getDayByNumber(routine, dayNumber);
    if (!day || !tracking) {
      return false;
    }

    const dayTracking = tracking.days.find(d => d.dayNumber === dayNumber);
    if (!dayTracking) {
      return false;
    }

    // Verificar que TODOS los ejercicios estén completados (incluyendo finishers)
    return day.exercises.every((_, exerciseIndex) => {
      const exerciseTracking = dayTracking.exercises.find(
        e => e.exerciseIndex === exerciseIndex
      );
      return exerciseTracking?.completed || false;
    });
  }

  getExerciseWeight(
    tracking: RoutineTracking | null,
    dayNumber: number,
    exerciseIndex: number
  ): number | undefined {
    if (!tracking) return undefined;

    const dayTracking = tracking.days.find(d => d.dayNumber === dayNumber);
    if (!dayTracking) return undefined;

    const exerciseTracking = dayTracking.exercises.find(
      e => e.exerciseIndex === exerciseIndex
    );

    return exerciseTracking?.weight;
  }

  async updateExerciseWeight(
    routine: WeeklyRoutine,
    currentTracking: RoutineTracking | null,
    dayNumber: number,
    exerciseIndex: number,
    weight: number | undefined
  ): Promise<RoutineTracking> {
    const baseTracking = currentTracking || this.initializeTracking(routine);
    const tracking: RoutineTracking = JSON.parse(JSON.stringify(baseTracking));

    let dayTracking = tracking.days.find(d => d.dayNumber === dayNumber);
    const day = routine.days.find(d => d.dayNumber === dayNumber);

    if (!dayTracking) {
      dayTracking = {
        id: day?.id,
        dayNumber,
        exercises: [],
      };
      tracking.days.push(dayTracking);
    } else if (!dayTracking.id) {
      dayTracking.id = day?.id;
    }

    const existingIndex = dayTracking.exercises.findIndex(
      e => e.exerciseIndex === exerciseIndex
    );

    const now = new Date().toISOString();
    const exerciseId = day?.exercises[exerciseIndex]?.id;

    if (existingIndex >= 0) {
      const existingExercise = dayTracking.exercises[existingIndex];
      const previousWeight = existingExercise.weight;

      if (weight !== undefined && weight !== null && weight !== previousWeight) {
        const weightHistory = existingExercise.weightHistory || [];
        const targetReps = day?.exercises[exerciseIndex]?.reps;
        weightHistory.push({
          weight: weight,
          date: now,
          dayNumber: dayNumber,
          completed: existingExercise.completed, // Save completion status
          repsPerSet: existingExercise.repsPerSet?.filter(r => r !== undefined) as number[] | undefined,
          targetReps: targetReps
        });

        dayTracking.exercises[existingIndex] = {
          ...existingExercise,
          id: existingExercise.id || exerciseId,
          weight: weight,
          weightHistory: weightHistory,
        };
      } else if (weight !== undefined) {
        dayTracking.exercises[existingIndex] = {
          ...existingExercise,
          id: existingExercise.id || exerciseId,
          weight: weight,
        };
      }
    } else {
      const exerciseRepsString = routine.days.find(d => d.dayNumber === dayNumber)?.exercises[exerciseIndex]?.reps || "0";
      const targetReps = routine.days.find(d => d.dayNumber === dayNumber)?.exercises[exerciseIndex]?.reps;
      const weightHistory = weight !== undefined && weight !== null ? [{
        weight: weight,
        date: now,
        dayNumber: dayNumber,
        completed: false,
        repsPerSet: undefined,
        targetReps: targetReps
      }] : [];

      dayTracking.exercises.push({
        id: exerciseId,
        dayNumber,
        exerciseIndex,
        completed: false,
        weight: weight,
        weightHistory: weightHistory,
        reps: this.parseReps(exerciseRepsString),
      });
    }

    await this.saveTracking(tracking, dayTracking?.id || day?.id);
    return tracking;
  }

  getCompletedSets(
    tracking: RoutineTracking | null,
    dayNumber: number,
    exerciseIndex: number,
    totalSets: number
  ): boolean[] {
    if (!tracking) {
      return new Array(totalSets).fill(false);
    }

    const dayTracking = tracking.days.find(d => d.dayNumber === dayNumber);
    if (!dayTracking) {
      return new Array(totalSets).fill(false);
    }

    const exerciseTracking = dayTracking.exercises.find(
      e => e.exerciseIndex === exerciseIndex
    );

    if (!exerciseTracking || !exerciseTracking.completedSets) {
      return new Array(totalSets).fill(false);
    }

    const completedSets = [...exerciseTracking.completedSets];
    while (completedSets.length < totalSets) {
      completedSets.push(false);
    }
    return completedSets.slice(0, totalSets);
  }

  async toggleSet(
    routine: WeeklyRoutine,
    tracking: RoutineTracking | null,
    dayNumber: number,
    exerciseIndex: number,
    setIndex: number,
    totalSets: number,
    reps?: number
  ): Promise<RoutineTracking> {
    const currentTracking: RoutineTracking = tracking ? JSON.parse(JSON.stringify(tracking)) : this.initializeTracking(routine);

    // Buscar o crear tracking del día
    let dayTracking = currentTracking.days.find(d => d.dayNumber === dayNumber);
    const day = routine.days.find(d => d.dayNumber === dayNumber);

    if (!dayTracking) {
      dayTracking = {
        id: day?.id,
        dayNumber,
        exercises: [],
      };
      currentTracking.days.push(dayTracking);
    } else if (!dayTracking.id) {
      dayTracking.id = day?.id;
    }

    // Buscar o crear tracking ejercicio
    let exerciseTracking = dayTracking.exercises.find((e: any) => e.exerciseIndex === exerciseIndex);
    const exerciseId = day?.exercises[exerciseIndex]?.id;

    if (!exerciseTracking) {
      exerciseTracking = {
        id: exerciseId,
        exerciseIndex,
        dayNumber,
        completed: false,
        completedSets: [],
        repsPerSet: [],
        reps: this.parseReps(day?.exercises[exerciseIndex]?.reps || "0"),
      };
      dayTracking.exercises.push(exerciseTracking);
    } else {
      // Ensure ID is set if it was missing
      exerciseTracking.id = exerciseTracking.id || exerciseId;
    }

    // Inicializar arrays si no existen y asegurar tamaño mínimo
    if (!exerciseTracking.completedSets) {
      exerciseTracking.completedSets = [];
    }
    while (exerciseTracking.completedSets.length < totalSets) {
      exerciseTracking.completedSets.push(false);
    }

    if (!exerciseTracking.repsPerSet) {
      exerciseTracking.repsPerSet = [];
    }
    while (exerciseTracking.repsPerSet.length < totalSets) {
      exerciseTracking.repsPerSet.push(undefined);
    }

    // Lógica principal
    const isCurrentlyCompleted = exerciseTracking.completedSets[setIndex] || false;

    if (reps !== undefined) {
      // Si enviamos reps, es para completar/actualizar
      exerciseTracking.completedSets[setIndex] = true;
      exerciseTracking.repsPerSet[setIndex] = reps;
    } else {
      // Comportamiento "toggle" clásico (si no hay reps, asumimos toggle simple)
      // Pero si ya estaba true, lo pasamos a false y borramos reps
      if (isCurrentlyCompleted) {
        exerciseTracking.completedSets[setIndex] = false;
        exerciseTracking.repsPerSet[setIndex] = undefined;
      } else {
        // Si estaba false y no enviamos reps... no deberíamos poder completar sin reps ahora,
        // pero por compatibilidad o si se llama sin reps, lo marcamos como completado (quizás con default?)
        // Dejaremos que UI maneje esto enviando reps. Si viene sin reps, toggle simple (sin guardar reps).
        exerciseTracking.completedSets[setIndex] = true;
      }
    }

    // Actualizar estado general del ejercicio
    const allSetsCompleted = exerciseTracking.completedSets.slice(0, totalSets).every(set => set === true);
    exerciseTracking.completed = allSetsCompleted;


    await this.saveTracking(currentTracking, dayTracking?.id || day?.id);
    return currentTracking;
  }

  getSetsProgress(
    tracking: RoutineTracking | null,
    dayNumber: number,
    exerciseIndex: number,
    totalSets: number
  ): { completed: number; total: number } {
    const completedSets = this.getCompletedSets(tracking, dayNumber, exerciseIndex, totalSets);
    const completed = completedSets.filter(set => set === true).length;
    return { completed, total: totalSets };
  }

  getRepsPerSet(tracking: RoutineTracking | null, dayNumber: number, exerciseIndex: number): (number | undefined)[] {
    if (!tracking) return [];
    const day = tracking.days.find(d => d.dayNumber === dayNumber);
    if (!day) return [];
    const exercise = day.exercises.find(e => e.exerciseIndex === exerciseIndex);
    return exercise?.repsPerSet || [];
  }

  // Utilidad para extraer un número de una cadena de reps (ej: "12-15" -> 12)
  private parseReps(repsString: string): number {
    const match = repsString.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }
}

