import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LogIn, UserPlus } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password);
      }
      showToast("Authentication successful.", "success");
      navigate('/'); // Redirect to the main canvas on success
    } catch (err) {
      // Determine if it's a backend drop or a standard auth error
      if (!err.response) {
        showToast("CRITICAL: Backend Offline. Verify port 8000.", "error");
      } else {
        showToast(err.response?.data?.detail || "Authentication failed.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-base relative overflow-hidden">
      {/* Extremely subtle mesh gradient hint using our primary accent color */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-text-main mb-2">INTLEQ</h1>
          <p className="text-text-muted text-xs font-mono uppercase tracking-widest">Platform Authentication</p>
        </div>

        <div className="bg-bg-elevated/40 backdrop-blur-xl border border-border-subtle rounded-2xl shadow-2xl p-8">
          
          {/* Tab Switcher */}
          <div className="flex space-x-1 bg-bg-base/50 p-1 rounded-xl border border-border-subtle mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${isLogin ? 'bg-bg-elevated text-text-main shadow-sm border border-border-subtle' : 'text-text-muted hover:text-text-main'}`}
            >
              <div className="flex items-center justify-center gap-2">
                <LogIn size={16} /> Sign In
              </div>
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${!isLogin ? 'bg-bg-elevated text-text-main shadow-sm border border-border-subtle' : 'text-text-muted hover:text-text-main'}`}
            >
              <div className="flex items-center justify-center gap-2">
                <UserPlus size={16} /> Register
              </div>
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">University Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-bg-base border border-border-subtle text-text-main rounded-xl px-4 py-3 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary transition-all"
                placeholder="student@university.edu"
                required
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wider">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-bg-base border border-border-subtle text-text-main rounded-xl px-4 py-3 focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-text-main text-bg-base font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity mt-6 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-bg-base border-t-transparent rounded-full animate-spin"></span>
              ) : (
                isLogin ? 'Initialize Session' : 'Create Account'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
