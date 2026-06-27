import { MessageSquare, LayoutDashboard, Settings } from 'lucide-react';

const Navigation = () => {
  return (
    <nav className="flex flex-col gap-1.5">
      <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-2 px-2">Navigation</p>
      
      <button className="flex items-center gap-3 px-3 py-2.5 bg-bg-elevated/80 text-text-main rounded-lg border border-border-subtle shadow-sm transition-all">
        <MessageSquare size={16} className="text-accent-primary" />
        <span className="text-sm font-medium">Current Session</span>
      </button>
      
      <button className="flex items-center gap-3 px-3 py-2.5 text-text-muted hover:text-text-main hover:bg-bg-elevated/50 rounded-lg transition-all">
        <LayoutDashboard size={16} />
        <span className="text-sm font-medium">RAG Directory</span>
      </button>

      <button className="flex items-center gap-3 px-3 py-2.5 text-text-muted hover:text-text-main hover:bg-bg-elevated/50 rounded-lg transition-all">
        <Settings size={16} />
        <span className="text-sm font-medium">System Settings</span>
      </button>
    </nav>
  );
};

export default Navigation;
