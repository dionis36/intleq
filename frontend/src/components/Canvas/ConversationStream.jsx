import EvaluationWidget from './EvaluationWidget';
import { UserCircle, Webhook, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../../context/AuthContext';

const ConversationStream = ({ messages, isGenerating }) => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-10 pb-10">
      {messages.map((msg, idx) => {
        const isUser = msg.role === 'user';
        
        return (
          <div key={idx} className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}>
            {isUser ? (
              <div className="flex flex-col items-end max-w-[85%]">
                {/* Attached File Pill */}
                {msg.attachedFile && (
                  <div className="mb-2 bg-bg-elevated/80 border border-border-subtle text-text-muted text-[11px] px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm">
                    <FileText size={12} className="text-accent-primary" />
                    <span className="font-medium">{msg.attachedFile}</span>
                  </div>
                )}
                <div className="flex gap-4 flex-row-reverse w-full">
                  <div className="shrink-0 pt-1">
                    <div className="w-8 h-8 flex items-center justify-center text-text-muted">
                      <UserCircle size={22} />
                    </div>
                  </div>
                  <div className="bg-bg-elevated border border-border-subtle text-text-main px-5 py-3.5 rounded-2xl rounded-tr-sm shadow-sm flex flex-col items-end">
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex gap-4 max-w-[85%] flex-row">
                <div className="shrink-0 pt-1">
                  <div className="w-8 h-8 flex items-center justify-center text-accent-primary">
                    <Webhook size={22} className="drop-shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
                  </div>
                </div>
                <div className="flex flex-col items-start w-full min-w-0">
                  {/* Markdown Renderer with Tailwind Typography styling */}
                  <div className="text-text-main text-sm/relaxed max-w-full prose prose-invert prose-p:leading-relaxed prose-pre:bg-bg-elevated/50 prose-pre:border prose-pre:border-border-subtle prose-headings:text-text-main prose-a:text-accent-primary prose-strong:text-text-main">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>

                  {/* Render Evaluation Widget beneath AI responses */}
                  {isAuthenticated && msg.log_id && (
                    <div className="mt-3">
                      <EvaluationWidget logId={msg.log_id} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Loading State Indicator */}
      {isGenerating && (
        <div className="flex w-full justify-start">
          <div className="flex gap-4 max-w-[85%] flex-row">
            <div className="shrink-0 pt-1">
              <div className="w-8 h-8 flex items-center justify-center text-accent-primary animate-pulse">
                <Webhook size={22} className="drop-shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
              </div>
            </div>
            <div className="flex flex-col items-start w-full">
              <div className="text-text-main text-sm/relaxed max-w-full">
                <div className="flex items-center gap-1 mt-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConversationStream;
