import { Navigate } from 'react-router-dom';
import { AuthService } from '../../../application/services/AuthService';

interface ProtectedRouteProps {
    children: JSX.Element;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const authService = new AuthService();
    const token = authService.getToken();

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return children;
};
