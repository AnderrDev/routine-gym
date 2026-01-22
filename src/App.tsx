import { useState, useEffect } from 'react';
import { HomePage } from './infrastructure/ui/pages/HomePage';
import { AuthPage } from './infrastructure/ui/pages/AuthPage';
import { AuthService } from './application/services/AuthService';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const authService = new AuthService();

  useEffect(() => {
    const token = authService.getToken();
    setIsAuthenticated(!!token);
  }, []);

  if (isAuthenticated === null) return null; // Esperar a cargar el token

  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={() => setIsAuthenticated(true)} />;
  }

  return <HomePage />;
}

export default App;

