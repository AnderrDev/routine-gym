import { WeeklyRoutine } from '../../domain/entities/WeeklyRoutine';
import { RoutineRepository } from '../../domain/ports/RoutineRepository';

export class RoutineService {
  constructor(
    private repository: RoutineRepository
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

  // Methods related to Routine Management ONLY

  getDayByNumber(routine: WeeklyRoutine, dayNumber: number) {
    return routine.days.find(day => day.dayNumber === dayNumber);
  }

  getCurrentDayNumber(): number {
    const today = new Date().getDay();
    // Convertir domingo (0) a 7, y ajustar para que lunes sea 1
    return today === 0 ? 7 : today;
  }
}

