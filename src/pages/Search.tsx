import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storage } from '@/services/storage';
import { parseM3U, deduplicateChannels } from '@/lib/m3u-parser';
import { fetchWithFallback } from '@/lib/fetch-utils';
import { ChannelGrid } from '@/components/ChannelGrid';
import { Search as SearchIcon, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GlobalSearch() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const { data: allChannels, isLoading, error, refetch } = useQuery({
    queryKey: ['global-search-data'],
    queryFn: async () => {
      const settings = await storage.getSettings();
      // Combine all simple repositories (TV, Movies, others)
      const repos = settings.repositories.filter(r => r.type === 'simple');
      const allUrls = repos.flatMap(r => r.items);
      
      const results = await Promise.all(
        allUrls.map(async (url) => {
          try {
            const res = await fetchWithFallback(url);
            const text = await res.text();
            // Determine if it's likely a movie repository based on categoryType
            const repo = repos.find(r => r.items.includes(url));
            const isMovie = repo?.categoryType === 'movie';
            return parseM3U(text, isMovie);
          } catch (e) {
            console.error(`Failed to fetch playlist in search: ${url}`, e);
            return [];
          }
        })
      );
      return deduplicateChannels(results.flat());
    },
    // Cache for 5 minutes since fetching everything is expensive
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="container px-4 md:px-8 mx-auto py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <div className="flex items-center space-x-3 mb-3">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <SearchIcon className="h-6 w-6" />
            </div>
            <h1 className="font-heading text-3xl font-extrabold tracking-tight">Global Search</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Searching across all available repositories and categories for "{query}".
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-4">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
          <p className="text-muted-foreground font-medium">Aggregating sources...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <AlertCircle className="h-12 w-12 text-destructive mb-4" />
          <h2 className="text-xl font-bold mb-2">Search failed</h2>
          <p className="text-muted-foreground mb-6 max-w-md">There was an error scanning the repositories. Please try again.</p>
          <Button onClick={() => refetch()}>Retry Search</Button>
        </div>
      ) : (
        <ChannelGrid channels={allChannels || []} initialSearch={query} />
      )}
    </div>
  );
}
