import { useState } from 'react';
import { useClearVideoHistory } from '../../hooks/useQueries';
import type { VideoMetadata } from '../../backend';
import { History, Trash2, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface VideoHistoryProps {
  history: VideoMetadata[];
}

export default function VideoHistory({ history }: VideoHistoryProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const clearHistory = useClearVideoHistory();

  const handleClear = async () => {
    if (!confirm('Are you sure you want to clear your video history?')) {
      return;
    }

    try {
      await clearHistory.mutateAsync();
      toast.success('History cleared successfully');
    } catch (error) {
      console.error('Clear history error:', error);
      toast.error('Failed to clear history');
    }
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const displayedHistory = isExpanded ? history : history.slice(0, 5);

  return (
    <div className="bg-card border rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-bold">Your Video History</h2>
          <span className="text-sm text-muted-foreground">({history.length})</span>
        </div>
        
        {history.length > 0 && (
          <button
            onClick={handleClear}
            disabled={clearHistory.isPending}
            className="inline-flex items-center gap-2 text-sm text-destructive hover:text-destructive/80 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      <div className="space-y-2">
        {displayedHistory.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{item.prompt}</p>
              <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{formatDate(item.timestamp)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {history.length > 5 && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-sm text-primary hover:text-primary/80 transition-colors"
        >
          {isExpanded ? 'Show Less' : `Show ${history.length - 5} More`}
        </button>
      )}
    </div>
  );
}
