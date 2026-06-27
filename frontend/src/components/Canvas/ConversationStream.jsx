import { UserCircle, Hexagon } from 'lucide-react';
import EvaluationWidget from './EvaluationWidget';

const ConversationStream = ({ messages, isGenerating }) => {
  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 w-full">
      {messages.map((msg, idx) => {
        const isUser = msg.role === 'user';
        
        return (
          <div key={idx} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-4 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
              
              {/* Avatar Column */}
              <div className="shrink-0 pt-1">
                {isUser ? (
                  <div className="w-8 h-8 rounded-lg bg-bg-elevated flex items-center justify-center border border-border-subtle text-text-muted shadow-sm">
                    <UserCircle size={18} />
                  </div>
                ) : (
                  <div className="relative w-8 h-8 rounded-lg bg-accent-primary/10 flex items-center justify-center border border-accent-primary/20 text-accent-primary shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                    <Hexagon size={18} fill="currentColor" className="opacity-20 absolute" />
                    <Hexagon size={18} className="relative z-10" />
                  </div>
                )}
              </div>

              {/* Content Column */}
              <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-1 px-1">
                  {isUser ? 'You' : 'INTLEQ System'}
                </span>
                
                <div className={`text-sm leading-relaxed ${
                  isUser 
                    ? 'px-5 py-3.5 bg-bg-elevated border border-border-subtle text-text-main rounded-2xl rounded-tr-sm' 
                    : 'text-text-main mt-1'
                }`}>
                  <div className="prose prose-invert max-w-none">
                    {msg.content}
                  </div>
                </div>

                {/* Render Evaluation Widget beneath AI responses */}
                {!isUser && (
                  <div className="mt-3">
                    <EvaluationWidget messageId={idx} />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Task 7 Compliance: Dynamic Loading State Skeleton */}
      {isGenerating && (
        <div className="flex w-full justify-start">
          <div className="flex gap-4 max-w-[85%] flex-row">
            <div className="shrink-0 pt-1">
              <div className="w-8 h-8 rounded-lg bg-accent-primary/10 flex items-center justify-center border border-accent-primary/20 text-accent-primary animate-pulse">
                <Hexagon size={18} />
              </div>
            </div>
            <div className="flex flex-col items-start w-full">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-2 px-1">
                INTLEQ System
              </span>
              <div className="w-64 animate-pulse flex flex-col gap-3 mt-1">
                <div className="h-2 bg-bg-elevated rounded w-full"></div>
                <div className="h-2 bg-bg-elevated rounded w-2/3"></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationStream;
