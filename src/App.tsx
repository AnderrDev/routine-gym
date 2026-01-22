import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './infrastructure/ui/pages/HomePage';
import { LoginPage } from './infrastructure/ui/pages/LoginPage';
import { RegisterPage } from './infrastructure/ui/pages/RegisterPage';
import { HistoryPage } from './infrastructure/ui/pages/HistoryPage';
import { RoutineBuilderPage } from './infrastructure/ui/pages/RoutineBuilderPage';
import { SettingsPage } from './infrastructure/ui/pages/SettingsPage';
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
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder"
          element={
            <ProtectedRoute>
              <RoutineBuilderPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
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

