import { useState, useRef } from 'react';
import { Send, Square, Paperclip, FileText, X, Loader2 } from 'lucide-react';
import apiClient from '../../api/client';
import { useToast } from '../../context/ToastContext';

const FloatingInputAnchor = ({ onSend, onStop, isLocked }) => {
  const [query, setQuery] = useState('');
  const [contextFile, setContextFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);
  const { showToast } = useToast();

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      const res = await apiClient.post('/api/uploads/document', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setContextFile({ name: file.name });
      showToast("Document mapped to local context.", "success");
    } catch (error) {
      showToast(error.response?.data?.detail || "Context upload failed.", "error");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!query.trim() || isLocked) return;
    onSend(query, contextFile);
    setQuery('');
    setContextFile(null);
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
          {/* Context Sieve Pill */}
          {contextFile && (
            <div className="absolute -top-12 left-2 bg-bg-elevated/90 backdrop-blur-md text-text-main text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-2 shadow-sm animate-in fade-in slide-in-from-bottom-2">
              <FileText size={14} className="text-accent-primary" />
              <span className="font-medium truncate max-w-[200px]">{contextFile.name}</span>
              <button type="button" onClick={() => setContextFile(null)} className="hover:text-accent-danger transition-colors ml-1">
                <X size={14} />
              </button>
            </div>
          )}

          {/* Hidden File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            accept=".txt,.md" 
            className="hidden" 
          />

          {/* Document Upload Button (Module 4.6 Bonus A integration point) */}
          <button 
            type="button" 
            onClick={() => fileInputRef.current?.click()}
            disabled={isLocked || isUploading} 
            className="ml-4 p-2 text-text-muted hover:text-text-main transition-colors disabled:opacity-50"
          >
            {isUploading ? <Loader2 size={20} className="animate-spin text-accent-primary" /> : <Paperclip size={20} />}
          </button>

          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={isLocked}
            placeholder={isLocked ? "Synthesizing AI response..." : "Query the university knowledge base..."}
            className="flex-1 bg-transparent border-none py-4 px-4 text-text-main focus:outline-none placeholder-text-muted/60 disabled:opacity-50"
          />

          {isLocked ? (
            <button 
              type="button" 
              onClick={onStop}
              className="mr-4 p-2 rounded-xl bg-accent-danger/10 text-accent-danger hover:bg-accent-danger hover:text-white transition-all shadow-sm"
              title="Stop Generation"
            >
              <Square size={18} className="fill-current" />
            </button>
          ) : (
            <button 
              type="submit" 
              disabled={!query.trim()}
              className={`mr-4 p-2 rounded-xl transition-all ${query.trim() ? 'bg-accent-primary text-white shadow-md' : 'text-text-muted disabled:opacity-50'}`}
            >
              <Send size={18} />
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default FloatingInputAnchor;
