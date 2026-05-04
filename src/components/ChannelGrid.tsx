import { useState, useMemo, useEffect } from 'react';
import { Channel } from '@/types';
import { ChannelCard } from './ChannelCard';
import { Input } from '@/components/ui/input';
import { Search, Ghost } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ChannelGridProps {
  channels: Channel[];
  itemsPerPage?: number;
  hidePagination?: boolean;
  hideSearch?: boolean;
  initialSearch?: string;
}

export function ChannelGrid({ 
  channels, 
  itemsPerPage = 20, 
  hidePagination = false, 
  hideSearch = false,
  initialSearch = ''
}: ChannelGridProps) {
  const [search, setSearch] = useState(initialSearch);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setSearch(initialSearch);
    setCurrentPage(1);
  }, [initialSearch]);

  const filteredChannels = useMemo(() => {
    if (!search.trim()) return channels;
    
    const searchTerms = search.toLowerCase().split(/\s+/).filter(Boolean);
    
    return channels.filter(ch => {
      const name = ch.name.toLowerCase();
      const group = ch.group.toLowerCase();
      
      // Every search term must be present in either name or group
      return searchTerms.every(term => 
        name.includes(term) || group.includes(term)
      );
    });
  }, [channels, search]);

  const totalPages = Math.ceil(filteredChannels.length / itemsPerPage);
  const currentChannels = filteredChannels.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-12">
      {!hideSearch && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="text-xl font-bold flex items-center gap-3 font-display">
            <span className="w-2 h-8 bg-primary rounded-full"></span> Available Streams
          </h2>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground opacity-50" />
            <Input
              placeholder="Search streams..."
              className="pl-9 h-10 rounded-md border-border bg-background shadow-sm focus:ring-primary focus:border-primary"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      )}

      {filteredChannels.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-muted/30 rounded-lg border border-dashed border-border">
          <div className="bg-background p-6 rounded-full mb-4 shadow-sm">
            <Ghost className="h-12 w-12 text-muted-foreground opacity-20" />
          </div>
          <h3 className="text-xl font-bold mb-2 font-display">No streams found</h3>
          <p className="text-muted-foreground max-w-sm text-sm">
            We couldn't find any channels matching your search criteria.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {currentChannels.map((channel) => (
              <div key={channel.id}>
                <ChannelCard channel={channel} />
              </div>
            ))}
          </div>

          {!hidePagination && totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 pt-12">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="rounded-md border-border hover:bg-muted"
              >
                Previous
              </Button>
              <div className="flex items-center space-x-1">
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  let pageNum = currentPage;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;

                  return (
                    <Button
                      key={i}
                      variant={currentPage === pageNum ? 'default' : 'outline'}
                      size="icon"
                      className={cn(
                        "h-10 w-10 rounded-md text-sm transition-all",
                        currentPage === pageNum ? "bg-primary shadow-green-sm" : "border-border hover:bg-muted"
                      )}
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="rounded-md border-border hover:bg-muted"
              >
                Next
              </Button>
            </div>
          )}
          {!hidePagination && (
            <div className="text-center text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-4">
              Displaying {currentChannels.length} OF {filteredChannels.length} STREAMS
            </div>
          )}
        </>
      )}
    </div>
  );
}
