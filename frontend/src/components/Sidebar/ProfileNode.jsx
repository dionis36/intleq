import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { UserCircle, LogOut } from 'lucide-react';

const ProfileNode = ({ isCollapsed }) => {
  const { authState, logout } = useContext(AuthContext);

  if (!authState.isAuthenticated) return null;

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl bg-bg-base border border-border-subtle w-full ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
      
      {/* Avatar & Info */}
      <div className="flex items-center gap-3 overflow-hidden">
        <div className="w-8 h-8 rounded-full bg-accent-primary/10 flex items-center justify-center text-accent-primary shrink-0">
          <UserCircle size={18} />
        </div>
        
        {!isCollapsed && (
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-text-main truncate">ID: {authState.user?.sub?.substring(0, 8) || 'User'}...</span>
            <span className="text-[10px] text-accent-primary font-mono uppercase tracking-widest">Secured JWT</span>
          </div>
        )}
      </div>

      {/* Logout Action */}
      {!isCollapsed && (
        <button onClick={logout} className="p-1.5 text-text-muted hover:text-accent-danger transition-colors shrink-0" title="Logout">
          <LogOut size={16} />
        </button>
      )}
    </div>
  );
};

export default ProfileNode;
