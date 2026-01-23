export interface AuthUser {
    id: string;
    email: string;
    name?: string;
    age?: number;
    height?: number;
    weight?: number;
    goal?: string;
    experienceLevel?: string;
    trainingMonths?: number;
}

export interface AuthResponse {
    access_token: string;
    user: AuthUser;
}

export class AuthService {
    private baseUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/auth`;

    async register(data: any): Promise<AuthUser> {
        const response = await fetch(`${this.baseUrl}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error en el registro');
        }

        return response.json();
    }

    async login(email: string, password: string): Promise<AuthResponse> {
        const response = await fetch(`${this.baseUrl}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Error en el login');
        }

        const authData = await response.json();
        localStorage.setItem('auth_token', authData.access_token);
        localStorage.setItem('auth_user', JSON.stringify(authData.user));

        return authData;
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
}
