import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import ChatPage from './pages/ChatPage';
import AppLayout from './layouts/AppLayout';

// Minimal placeholder before we build Module 4.7
const AdminPage = () => (
  <div className="h-full w-full flex items-center justify-center">
    <h1 className="text-2xl">Admin Dashboard (Module 4.7)</h1>
  </div>
);


function App() {
  return (
    <Routes>
      {/* Public Guest Route */}
      <Route path="/auth" element={<AuthPage />} />
      
      {/* Protected Layout Wrapper */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="/" element={<ChatPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
