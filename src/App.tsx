import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './infrastructure/ui/pages/HomePage';
import { LoginPage } from './infrastructure/ui/pages/LoginPage';
import { RegisterPage } from './infrastructure/ui/pages/RegisterPage';
import { ProtectedRoute } from './infrastructure/ui/components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />
        {/* Redirigir cualquier otra ruta a la raíz */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

