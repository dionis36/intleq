import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const AppLayout = () => {
  const { isDark, toggleTheme } = useTheme();
  return (
    <div className="flex h-screen w-full bg-bg-base text-text-main overflow-hidden">
      {/* The INTLEQ Left Sidebar (Fixed 260px) */}
      <div className="hidden md:flex w-[260px] flex-col border-r border-border-subtle bg-bg-base/50 relative z-10">
        <Sidebar />
      </div>

      {/* The Massive Fluid Central Canvas */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden bg-bg-elevated/20">
        
        {/* Universal Theme Toggle (Top Right) */}
        <button 
          onClick={toggleTheme}
          className="absolute top-6 right-8 z-50 p-2.5 rounded-xl border border-border-subtle bg-bg-elevated/50 backdrop-blur-md text-text-muted hover:text-text-main hover:bg-bg-elevated transition-all shadow-sm group"
          title={isDark ? "Engage Light Mode" : "Engage Dark Mode"}
        >
          {isDark ? (
            <Sun size={18} className="group-hover:text-accent-primary transition-colors" />
          ) : (
            <Moon size={18} className="group-hover:text-accent-primary transition-colors" />
          )}
        </button>

        {/* Subtle mesh background for the chat canvas */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent-primary/5 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="flex-1 relative z-10 flex flex-col overflow-hidden">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AppLayout;
