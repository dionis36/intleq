import { useState } from 'react';
import { ThumbsUp, Minus, ThumbsDown } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import apiClient from '../../api/client';

const EvaluationWidget = ({ logId }) => {
  const [submitted, setSubmitted] = useState(false);
  const { showToast } = useToast();

  const handleRate = async (rating) => {
    try {
      await apiClient.post('/api/eval/rate', {
        log_id: logId,
        rating: rating.charAt(0).toUpperCase() + rating.slice(1) // "Good", "Average", "Poor"
      });
      setSubmitted(true);
      showToast(`Feedback recorded: ${rating}`, "success");
    } catch (error) {
      showToast("Failed to record feedback.", "error");
    }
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
