import { useState, useEffect } from 'react'

function App() {
  // Default to dark mode for that premium stealth look
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-bg-base text-text-main flex flex-col items-center justify-center transition-colors duration-300">
      <div className="p-8 border border-border-subtle rounded-2xl bg-bg-elevated max-w-md w-full shadow-2xl">
        <h1 className="text-2xl font-semibold tracking-tight mb-2">INTLEQ Foundation</h1>
        <p className="text-text-muted text-sm mb-6 font-mono">Module 4.1: Dynamic Engine Active</p>
        
        <button 
          onClick={() => setDarkMode(!darkMode)}
          className="w-full bg-accent-primary text-white font-medium py-2.5 rounded-lg hover:opacity-90 transition-opacity"
        >
          Engage {darkMode ? "Light" : "Dark"} Mode
        </button>
      </div>
    </div>
  )
}

export default App
