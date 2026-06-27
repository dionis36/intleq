import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  // Show a sleek terminal-style loader while checking the JWT state
  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-bg-base text-text-muted">
        <span className="font-mono text-sm tracking-widest uppercase">Initializing Secure Session...</span>
      </div>
    );
  }

  // Redirect to Auth portal if the token is missing or dead
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return children;
};

export default ProtectedRoute;
