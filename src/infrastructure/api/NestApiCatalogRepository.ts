import { CatalogRepository } from '../../domain/ports/CatalogRepository';
import { CatalogExercise } from '../../domain/entities/CatalogExercise';
import { AuthService } from '../../application/services/AuthService';

export class NestApiCatalogRepository implements CatalogRepository {
    private baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    private authService = new AuthService();

    async getAllExercises(): Promise<CatalogExercise[]> {
        try {
            const token = this.authService.getToken();
            if (!token) return [];

            const response = await fetch(`${this.baseUrl}/exercises`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                console.error('Failed to fetch exercises:', await response.text());
                return [];
            }

            return await response.json();
        } catch (error) {
            console.error('Error fetching exercises from API:', error);
            return [];
        }
    }
}
