import { useState, useEffect } from 'react';
import { storage } from '@/services/storage';
import { HistoryItem } from '@/types';
import { ChannelCard } from './ChannelCard';
import { History, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function RecentlyWatched() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const rawHistory = storage.getHistory();
    const session = storage.getSession();
    
    if (session) {
      setHistory(rawHistory);
    } else {
      // Filter out adult content for guests
      setHistory(rawHistory.filter(item => item.categoryType !== 'adult'));
    }
  }, []);

  const handleClear = () => {
    storage.clearHistory();
    setHistory([]);
  };

  if (history.length === 0) return null;

  return (
    <section className="py-12 border-b border-border bg-muted/20">
      <div className="container px-4 md:px-8 mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-heading text-2xl font-extrabold tracking-tight uppercase">Recently Watched</h2>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mt-1">Pick up where you left off</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleClear}
            className="text-[10px] font-bold uppercase tracking-widest hover:text-destructive flex items-center gap-2"
          >
            <X className="h-3 w-3" /> Clear History
          </Button>
        </div>

        <div className="relative group">
          <div className="flex overflow-x-auto space-x-6 pb-6 scrollbar-hide snap-x">
            {history.map((item) => (
              <div key={`${item.id}-${item.viewedAt}`} className="min-w-[280px] md:min-w-[320px] snap-start transition-transform hover:scale-[1.02] duration-300">
                <ChannelCard channel={item} />
              </div>
            ))}
          </div>
          
          {/* Subtle overlay for horizontal scroll hint */}
          <div className="absolute right-0 top-0 bottom-6 w-20 bg-gradient-to-l from-background/20 to-transparent pointer-events-none hidden md:block"></div>
        </div>
      </div>
    </section>
  );
}
