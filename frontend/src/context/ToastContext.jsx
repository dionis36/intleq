import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      
      {/* The Global Slide-In Micro-Toast */}
      <div className={`fixed top-6 right-6 z-50 transition-all duration-300 transform ${toast ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0 pointer-events-none'}`}>
        {toast && (
          <div className="flex items-center px-5 py-3.5 rounded-xl border border-border-subtle bg-bg-elevated/80 backdrop-blur-xl shadow-2xl relative overflow-hidden min-w-[300px]">
            {/* Minimalist colored indicator line */}
            <div className={`w-1 absolute left-0 top-0 bottom-0 ${toast.type === 'error' ? 'bg-accent-danger' : 'bg-accent-primary'}`} />
            <div className="ml-2">
              <p className="text-[10px] font-bold tracking-widest uppercase text-text-muted mb-0.5">
                {toast.type === 'error' ? 'System Error' : 'System Notice'}
              </p>
              <p className="font-mono text-xs text-text-main">{toast.message}</p>
            </div>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
