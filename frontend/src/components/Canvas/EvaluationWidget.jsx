import { useState } from 'react';
import { ThumbsUp, Minus, ThumbsDown } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const EvaluationWidget = ({ messageId }) => {
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  const handleRate = (rating) => {
    // This will trigger the actual /api/eval endpoint shortly.
    setSubmitted(true);
    showToast(`Feedback recorded: ${rating}`, "success");
  };

  if (submitted) {
    return (
      <span className="text-[10px] font-mono text-accent-primary uppercase tracking-widest">
        ✓ Feedback Recorded
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button onClick={() => handleRate('good')} className="p-1.5 rounded-md border border-transparent hover:border-border-subtle hover:bg-bg-elevated text-text-muted hover:text-green-500 transition-all" title="Good">
        <ThumbsUp size={14} />
      </button>
      <button onClick={() => handleRate('average')} className="p-1.5 rounded-md border border-transparent hover:border-border-subtle hover:bg-bg-elevated text-text-muted hover:text-yellow-500 transition-all" title="Average">
        <Minus size={14} />
      </button>
      <button onClick={() => handleRate('poor')} className="p-1.5 rounded-md border border-transparent hover:border-border-subtle hover:bg-bg-elevated text-text-muted hover:text-red-500 transition-all" title="Poor">
        <ThumbsDown size={14} />
      </button>
    </div>
  );
};

export default EvaluationWidget;
