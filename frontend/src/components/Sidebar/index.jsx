import ProfileNode from './ProfileNode';
import Navigation from './Navigation';
import { PanelLeftClose, PanelLeftOpen, Plus, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`p-6 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && <div className="font-bold text-lg tracking-widest text-text-main">INTLEQ</div>}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-text-muted hover:text-text-main transition-colors p-1"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
      </div>

      {/* Primary Action */}
      <div className="px-4 mb-6">
        <button 
          onClick={() => {
            window.dispatchEvent(new CustomEvent('intleq_new_session'));
            if (window.location.pathname !== '/') {
               window.location.href = '/';
            }
          }}
          className={`w-full flex items-center justify-center gap-2 bg-accent-primary hover:bg-blue-600 text-white py-2.5 rounded-xl transition-all shadow-lg shadow-accent-primary/20 ${isCollapsed ? 'px-0' : 'px-4'}`}
          title="Start New Session"
        >
          <Plus size={isCollapsed ? 20 : 18} />
          {!isCollapsed && <span className="font-medium">New Session</span>}
        </button>
      </div>

      {/* Main Navigation */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <Navigation isCollapsed={isCollapsed} />
      </div>

      {/* Bottom Anchor */}
      <div className="mt-auto border-t border-border-subtle p-4 flex flex-col gap-2">
        <button 
          onClick={toggleTheme}
          className={`flex items-center gap-3 p-3 rounded-xl hover:bg-bg-elevated text-text-muted transition-colors w-full ${isCollapsed ? 'justify-center' : 'justify-start'}`}
          title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
          {!isCollapsed && <span className="text-sm font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>
        <ProfileNode isCollapsed={isCollapsed} />
      </div>
    </div>
  );
};

export default Sidebar;
