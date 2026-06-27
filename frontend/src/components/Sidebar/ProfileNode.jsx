import { useAuth } from '../../context/AuthContext';
import { UserCircle, LogOut, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProfileNode = ({ isCollapsed }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className={`flex items-center p-3 rounded-xl bg-bg-base border border-border-subtle w-full ${isCollapsed ? 'justify-center' : 'justify-center cursor-pointer hover:bg-bg-elevated transition-colors'}`}
           onClick={() => !isCollapsed && navigate('/auth')}
           title={isCollapsed ? "Log In" : undefined}>
        {isCollapsed ? (
          <button onClick={(e) => { e.stopPropagation(); navigate('/auth'); }} className="text-text-muted hover:text-accent-primary transition-colors">
            <LogIn size={18} />
          </button>
        ) : (
          <span className="text-sm font-medium text-text-muted">Log in to save chats</span>
        )}
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl bg-bg-base border border-border-subtle w-full ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
      
      {/* Avatar & Info */}
      <div className="flex items-center gap-3 overflow-hidden">
        <div className="w-8 h-8 rounded-full bg-accent-primary/10 flex items-center justify-center text-accent-primary shrink-0">
          <UserCircle size={18} />
        </div>
        
        {!isCollapsed && (
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-text-main truncate">ID: {user?.id?.substring(0, 8) || 'User'}...</span>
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
