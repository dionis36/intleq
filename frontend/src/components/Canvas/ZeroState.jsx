import { BookOpen, Map, GraduationCap, Building } from 'lucide-react';

const SUGGESTIONS = [
  { icon: <BookOpen size={20} />, text: "What are the Library opening hours during exams?" },
  { icon: <Map size={20} />, text: "Where is the Computer Science faculty located?" },
  { icon: <GraduationCap size={20} />, text: "What are the prerequisites for graduation?" },
  { icon: <Building size={20} />, text: "What are the rules for the student hostel?" }
];

const ZeroState = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center max-w-3xl mx-auto pt-[15vh]">
      <h2 className="text-3xl font-semibold tracking-tight text-text-main mb-3">How can I assist you today?</h2>
      <p className="text-text-muted font-mono text-sm mb-12">INTLEQ Knowledge Base v1.0</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {SUGGESTIONS.map((s, i) => (
          <button 
            key={i}
            onClick={() => onSelect(s.text)}
            className="flex items-center gap-4 p-5 bg-bg-elevated/40 border border-border-subtle rounded-2xl hover:bg-bg-elevated hover:border-accent-primary/50 transition-all text-left group"
          >
            <div className="p-2 bg-bg-base rounded-xl text-text-muted group-hover:text-accent-primary transition-colors border border-border-subtle shadow-sm">
              {s.icon}
            </div>
            <span className="text-sm font-medium text-text-muted group-hover:text-text-main transition-colors">
              {s.text}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ZeroState;
