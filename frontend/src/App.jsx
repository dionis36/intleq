import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import ChatPage from './pages/ChatPage';
import AppLayout from './layouts/AppLayout';

import AdminPage from './pages/AdminPage';
function App() {
  return (
    <Routes>
      {/* Public Guest Route */}
      <Route path="/auth" element={<AuthPage />} />
      
      {/* Universal Layout Wrapper (Guest & Authenticated) */}
      <Route element={<AppLayout />}>
        {/* Guest Chat Canvas */}
        <Route path="/" element={<ChatPage />} />
        {/* Protected Admin Canvas */}
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        } />
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
