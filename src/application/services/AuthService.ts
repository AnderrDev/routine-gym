import { db, UserEntity } from '../../infrastructure/persistence/db/db';
import { LocalSeed } from '../../infrastructure/persistence/seed/LocalSeed';
import { v4 as uuidv4 } from 'uuid';

export interface AuthUser extends Omit<UserEntity, 'password' | 'createdAt' | 'updatedAt'> { }

export interface AuthResponse {
    access_token: string;
    user: AuthUser;
}

export class AuthService {

    async register(data: any): Promise<AuthUser> {
        // 1. Check if user exists
        const existing = await db.users.where('email').equals(data.email).first();
        if (existing) {
            throw new Error('El usuario ya existe');
        }

        // 2. Create User
        const userId = uuidv4();
        const now = new Date().toISOString();

        const newUser: UserEntity = {
            id: userId,
            email: data.email,
            name: data.name,
            password: data.password, // In a real local-first app, we might check this or just ignore if only one user
            age: data.age,
            height: data.height,
            weight: data.weight,
            goal: data.goal,
            experienceLevel: data.experienceLevel,
            trainingMonths: data.trainingMonths,
            createdAt: now,
            updatedAt: now
        };

        await db.users.add(newUser);

        // 3. Seed Initial Data
        await LocalSeed.seed(userId);

        return this.mapUser(newUser);
    }

    async login(email: string, password: string): Promise<AuthResponse> {
        // 1. Find user
        const user = await db.users.where('email').equals(email).first();

        if (!user) {
            throw new Error('Credenciales inválidas');
        }

        // 2. Validate Password (Simple check for this local implementation)
        // In a real scenario, compare hashes. Here we just assume if it exists locally it's fine 
        // OR check strict equality if we stored it.
        if (user.password && user.password !== password) {
            throw new Error('Credenciales inválidas');
        }

        const authUser = this.mapUser(user);

        // Persist session
        const token = 'local-token-' + uuidv4();
        localStorage.setItem('auth_token', token);
        localStorage.setItem('auth_user', JSON.stringify(authUser));

        return {
            access_token: token,
            user: authUser
        };
    }

    logout() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
    }

    getCurrentUser(): AuthUser | null {
        const user = localStorage.getItem('auth_user');
        return user ? JSON.parse(user) : null;
    }

    getToken(): string | null {
        return localStorage.getItem('auth_token');
    }

    private mapUser(entity: UserEntity): AuthUser {
        const { password, createdAt, updatedAt, ...rest } = entity;
        return rest;
    }
}
