import { useState } from 'react';
import { Send, Paperclip } from 'lucide-react';

const FloatingInputAnchor = ({ onSend, isLocked }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim() || isLocked) return;
    onSend(query);
    setQuery('');
  };

  return (
    <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-bg-base via-bg-base/90 to-transparent">
      <div className="max-w-3xl mx-auto relative">
        
        {/* Task 7 Loading Status: Pulse line across the top border */}
        {isLocked && (
           <div className="absolute top-0 left-8 right-8 h-[1px] bg-accent-primary z-20 overflow-hidden shadow-[0_0_10px_rgba(37,99,235,1)]">
             <div className="w-full h-full bg-white opacity-50 animate-pulse"></div>
           </div>
        )}

        <form 
          onSubmit={handleSubmit} 
          className={`relative flex items-center bg-bg-elevated/60 backdrop-blur-2xl border ${isLocked ? 'border-accent-primary/50 shadow-[0_0_20px_rgba(37,99,235,0.1)]' : 'border-border-subtle'} rounded-2xl shadow-xl transition-all duration-300`}
        >
          {/* Document Upload Button (Module 4.6 Bonus A integration point) */}
          <button type="button" disabled={isLocked} className="ml-4 p-2 text-text-muted hover:text-text-main transition-colors disabled:opacity-50">
            <Paperclip size={20} />
          </button>

          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isLocked}
            placeholder={isLocked ? "Synthesizing AI response..." : "Query the university knowledge base..."}
            className="flex-1 bg-transparent border-none py-4 px-4 text-text-main focus:outline-none placeholder-text-muted/60 disabled:opacity-50"
          />

          <button 
            type="submit" 
            disabled={!query.trim() || isLocked}
            className={`mr-4 p-2 rounded-xl transition-all ${query.trim() && !isLocked ? 'bg-accent-primary text-white shadow-md' : 'text-text-muted disabled:opacity-50'}`}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default FloatingInputAnchor;
