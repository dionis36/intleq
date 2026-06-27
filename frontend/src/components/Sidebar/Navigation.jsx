import { NavLink } from 'react-router-dom';
import { MessageSquare, Database, History } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const Navigation = ({ isCollapsed }) => {
  const { user, isAuthenticated } = useAuth();
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [history, setHistory] = useState([]);

  // Load user-specific history on mount or user change
  useEffect(() => {
    if (user?.id) {
      const saved = localStorage.getItem(`intleq_history_${user.id}`);
      if (saved) {
        setHistory(JSON.parse(saved));
      } else {
        setHistory([]);
      }
    } else {
      setHistory([]);
    }
  }, [user?.id]);

  // Save to localStorage whenever history changes
  useEffect(() => {
    if (user?.id && history.length > 0) {
      localStorage.setItem(`intleq_history_${user.id}`, JSON.stringify(history));
    }
  }, [history, user?.id]);

  useEffect(() => {
    const handleSyncSession = (e) => {
      const { sessionId, messages } = e.detail;
      const firstUserQuery = messages.find(m => m.role === 'user')?.content || 'Empty Session';
      const title = firstUserQuery.length > 25 ? firstUserQuery.substring(0, 25) + '...' : firstUserQuery;
      
      setActiveSessionId(sessionId);

      setHistory(prev => {
        const existingIndex = prev.findIndex(s => s.id === sessionId);
        if (existingIndex >= 0) {
          const newHistory = [...prev];
          newHistory[existingIndex] = { ...newHistory[existingIndex], title, messages };
          return newHistory;
        } else {
          return [{ id: sessionId, title, messages }, ...prev];
        }
      });
    };

    const handleNewSession = () => setActiveSessionId(null);

    window.addEventListener('intleq_sync_session', handleSyncSession);
    window.addEventListener('intleq_new_session', handleNewSession);
    
    return () => {
      window.removeEventListener('intleq_sync_session', handleSyncSession);
      window.removeEventListener('intleq_new_session', handleNewSession);
    };
  }, []);

  const handleLoadClick = (chat) => {
    window.dispatchEvent(new CustomEvent('intleq_load_session', { 
      detail: { sessionId: chat.id, messages: chat.messages } 
    }));
    setActiveSessionId(chat.id);
    if (window.location.pathname !== '/') window.location.href = '/';
  };
  
  const links = [
    { label: 'PLATFORM', items: [{ name: 'Chat', path: '/', icon: MessageSquare }] }
  ];

  if (user?.role === 'admin') {
    links.push({ label: 'MANAGEMENT', items: [{ name: 'RAG Ingestion', path: '/admin', icon: Database }] });
  }

  return (
    <nav className="space-y-6 mt-2">
      {links.map((section, idx) => (
        <div key={idx} className="flex flex-col gap-1">
          {!isCollapsed && (
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest px-3 mb-1">
              {section.label}
            </span>
          )}
          {section.items.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-bg-elevated text-text-main shadow-sm border border-border-subtle' 
                    : 'text-text-muted hover:text-text-main hover:bg-bg-elevated/50 border border-transparent'
                } ${isCollapsed ? 'justify-center' : 'justify-start'}`
              }
              title={isCollapsed ? link.name : undefined}
            >
              <link.icon size={18} className="shrink-0" />
              {!isCollapsed && <span className="text-sm font-medium">{link.name}</span>}
            </NavLink>
          ))}
        </div>
      ))}

      {/* Dynamic History Folders (Hidden for Guests) */}
      {isAuthenticated && history.length > 0 && (
        <div className="flex flex-col gap-1">
          {!isCollapsed && (
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest px-3 mb-1 mt-4">
              Recent Chats
            </span>
          )}
          {history.map((chat) => (
             <button 
               key={chat.id} 
               onClick={() => handleLoadClick(chat)}
               className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                 activeSessionId === chat.id 
                  ? 'bg-bg-elevated/80 text-text-main shadow-sm border border-border-subtle'
                  : 'text-text-muted hover:text-text-main hover:bg-bg-elevated/50 border border-transparent'
               } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
               title={isCollapsed ? chat.title : undefined}
             >
                <History size={18} className="shrink-0" />
                {!isCollapsed && <span className="text-sm font-medium truncate flex-1 text-left">{chat.title}</span>}
             </button>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navigation;
