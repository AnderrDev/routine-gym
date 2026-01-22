import { CatalogExercise } from '../entities/CatalogExercise';

export interface CatalogRepository {
    getAllExercises(): Promise<CatalogExercise[]>;
}
