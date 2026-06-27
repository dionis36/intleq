import { NavLink } from 'react-router-dom';
import { MessageSquare, Database, History, Edit2, Trash2, Check, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const Navigation = ({ isCollapsed }) => {
  const { user, isAuthenticated } = useAuth();
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [history, setHistory] = useState([]);
  
  // Edit & Delete State
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [deletingId, setDeletingId] = useState(null);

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
    // Prevent load if we are editing
    if (editingId === chat.id) return;
    
    window.dispatchEvent(new CustomEvent('intleq_load_session', { 
      detail: { sessionId: chat.id, messages: chat.messages } 
    }));
    setActiveSessionId(chat.id);
    if (window.location.pathname !== '/') window.location.href = '/';
  };

  const saveRename = (id) => {
    if (!editTitle.trim()) {
      setEditingId(null);
      return;
    }
    setHistory(prev => prev.map(chat => chat.id === id ? { ...chat, title: editTitle } : chat));
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (!deletingId) return;
    const newHistory = history.filter(chat => chat.id !== deletingId.id);
    setHistory(newHistory);
    
    if (activeSessionId === deletingId.id) {
      window.dispatchEvent(new CustomEvent('intleq_new_session'));
      setActiveSessionId(null);
    }
    setDeletingId(null);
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
             <div key={chat.id} className="relative group flex items-center">
               {editingId === chat.id && !isCollapsed ? (
                 <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl w-full ${activeSessionId === chat.id ? 'bg-bg-elevated/80 border border-border-subtle' : 'bg-bg-elevated/50'}`}>
                   <History size={18} className="text-text-muted shrink-0" />
                   <input
                     type="text"
                     autoFocus
                     value={editTitle}
                     onChange={(e) => setEditTitle(e.target.value)}
                     onKeyDown={(e) => {
                       if (e.key === 'Enter') saveRename(chat.id);
                       if (e.key === 'Escape') setEditingId(null);
                     }}
                     className="flex-1 bg-transparent text-sm text-text-main outline-none min-w-0"
                   />
                   <button onClick={() => saveRename(chat.id)} className="text-green-500 hover:text-green-400 p-0.5">
                     <Check size={14} />
                   </button>
                   <button onClick={() => setEditingId(null)} className="text-red-500 hover:text-red-400 p-0.5">
                     <X size={14} />
                   </button>
                 </div>
               ) : (
                 <button 
                   onClick={() => handleLoadClick(chat)}
                   className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 w-full ${
                     activeSessionId === chat.id 
                      ? 'bg-bg-elevated/80 text-text-main shadow-sm border border-border-subtle'
                      : 'text-text-muted hover:text-text-main hover:bg-bg-elevated/50 border border-transparent'
                   } ${isCollapsed ? 'justify-center' : 'justify-start'}`}
                   title={isCollapsed ? chat.title : undefined}
                 >
                    <History size={18} className="shrink-0" />
                    {!isCollapsed && <span className="text-sm font-medium truncate flex-1 text-left">{chat.title}</span>}
                 </button>
               )}

               {!isCollapsed && editingId !== chat.id && (
                 <div className="absolute right-2 hidden group-hover:flex items-center gap-0.5 bg-bg-base/90 backdrop-blur-md p-1 rounded-lg shadow-sm border border-border-subtle">
                   <button onClick={(e) => { e.stopPropagation(); setEditTitle(chat.title); setEditingId(chat.id); }} className="text-text-muted hover:text-accent-primary p-1 rounded-md transition-colors">
                     <Edit2 size={12} />
                   </button>
                   <button onClick={(e) => { e.stopPropagation(); setDeletingId(chat); }} className="text-text-muted hover:text-red-500 p-1 rounded-md transition-colors">
                     <Trash2 size={12} />
                   </button>
                 </div>
               )}
             </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-bg-base border border-border-subtle rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-bold text-text-main mb-2">Delete Chat?</h3>
            <p className="text-sm text-text-muted mb-6">
              Are you sure you want to delete "<span className="text-text-main font-medium">{deletingId.title}</span>"? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button 
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 text-sm font-medium text-text-main hover:bg-bg-elevated rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors shadow-lg shadow-red-500/20"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;
