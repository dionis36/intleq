import { useAuth } from '../../context/AuthContext';
import { UserCircle, LogOut } from 'lucide-react';

const ProfileNode = () => {
  const { user, logout } = useAuth();
  
  return (
    <div className="flex items-center justify-between p-3 bg-bg-elevated/40 border border-border-subtle rounded-xl shadow-sm group">
      <div className="flex items-center gap-3 overflow-hidden">
        <div className="p-1.5 bg-accent-primary/10 text-accent-primary rounded-lg border border-accent-primary/20">
          <UserCircle size={20} />
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-xs font-bold text-text-main tracking-wide truncate">
            {user?.id ? `ID: ${user.id.substring(0,8)}...` : "Student Node"}
          </span>
          <span className="text-[9px] font-mono text-accent-primary uppercase tracking-widest">
            Secured JWT
          </span>
        </div>
      </div>
      <button 
        onClick={logout}
        className="p-1.5 text-text-muted hover:text-accent-danger transition-colors opacity-0 group-hover:opacity-100"
        title="End Session"
      >
        <LogOut size={16} />
      </button>
    </div>
  );
};

export default ProfileNode;
