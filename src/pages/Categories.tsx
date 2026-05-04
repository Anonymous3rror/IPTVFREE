import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { storage } from '@/services/storage';
import { parseM3U, deduplicateChannels } from '@/lib/m3u-parser';
import { fetchWithFallback } from '@/lib/fetch-utils';
import { ChannelGrid } from '@/components/ChannelGrid';
import { Grid, Loader2, ListFilter, Play } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

export default function Categories() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const { data: tvChannels, isLoading: tvLoading } = useQuery({
    queryKey: ['categories-tv'],
    queryFn: async () => {
      const settings = await storage.getSettings();
      const tvRepos = settings.repositories.filter(r => r.categoryType === 'tv' && r.type === 'simple');
      const allUrls = tvRepos.flatMap(r => r.items);
      
      const all = await Promise.all(allUrls.map(async u => {
        try {
          const r = await fetchWithFallback(u);
          const raw = parseM3U(await r.text());
          return raw.map(c => ({ ...c, categoryType: 'tv' as const }));
        } catch { return []; }
      }));
      return deduplicateChannels(all.flat());
    }
  });

  const { data: movieChannels, isLoading: movieLoading } = useQuery({
    queryKey: ['categories-movies'],
    queryFn: async () => {
      const settings = await storage.getSettings();
      const movieRepos = settings.repositories.filter(r => r.categoryType === 'movie' && r.type === 'simple');
      const movieUrls = movieRepos.flatMap(r => r.items);

      const all = await Promise.all(movieUrls.map(async u => {
        try {
          const r = await fetchWithFallback(u);
          const raw = parseM3U(await r.text(), true);
          return raw.map(c => ({ ...c, categoryType: 'movie' as const }));
        } catch { return []; }
      }));
      return deduplicateChannels(all.flat());
    }
  });

  const getCategories = (channels: any[] = []) => {
    const groups = new Set<string>();
    channels.forEach(ch => {
      if (ch.group) groups.add(ch.group);
    });
    return Array.from(groups).sort();
  };

  const tvCategories = getCategories(tvChannels);
  const movieCategories = getCategories(movieChannels);

  const isLoading = tvLoading || movieLoading;

  return (
    <div className="container px-4 md:px-8 mx-auto py-12">
      <div className="mb-12">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <Grid className="w-6 h-6" />
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight uppercase">Category Hub</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl text-lg font-sans">
          Discover a wide range of categories. From sports and news to action movies and documentaries, find exactly what you want to watch.
        </p>
      </div>

      <Tabs defaultValue="tv" className="w-full space-y-12" onValueChange={() => setSelectedCategory(null)}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-2">
          <TabsList className="bg-muted p-1 rounded-md h-12 w-full max-w-md">
            <TabsTrigger value="tv" className="rounded-sm font-bold flex-1 uppercase text-xs tracking-widest">Live TV</TabsTrigger>
            <TabsTrigger value="movies" className="rounded-sm font-bold flex-1 uppercase text-xs tracking-widest">Movies</TabsTrigger>
          </TabsList>
          
          {selectedCategory && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Filtered by:</span>
              <Badge className="bg-primary hover:bg-primary text-white rounded-sm px-3 py-1 font-bold text-[10px] uppercase tracking-wider">{selectedCategory}</Badge>
            </div>
          )}
        </div>

        <TabsContent value="tv" className="space-y-12 outline-none">
          <CategorySelector 
            categories={tvCategories} 
            selected={selectedCategory} 
            onSelect={setSelectedCategory} 
          />
          {selectedCategory ? (
            <ChannelGrid channels={tvChannels?.filter(c => c.group === selectedCategory) || []} />
          ) : (
            <div className="text-center py-20 bg-muted/30 rounded-lg border border-dashed border-border">
              <ListFilter className="h-10 w-10 text-muted-foreground opacity-20 mx-auto mb-4" />
              <p className="text-muted-foreground font-medium uppercase text-xs tracking-widest">Select a category to begin browsing</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="movies" className="space-y-8">
          <CategorySelector 
            categories={movieCategories} 
            selected={selectedCategory} 
            onSelect={setSelectedCategory} 
          />
          {selectedCategory ? (
            <ChannelGrid channels={movieChannels?.filter(c => c.group === selectedCategory) || []} />
          ) : (
            <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
              <ListFilter className="h-10 w-10 text-muted-foreground opacity-30 mx-auto mb-4" />
              <p className="text-muted-foreground font-medium">Please select a category above to browse movies</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {isLoading && (
        <div className="fixed inset-0 bg-background/50 backdrop-blur-sm z-[60] flex items-center justify-center">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
        </div>
      )}
    </div>
  );
}

function CategorySelector({ categories, selected, onSelect }: any) {
  return (
    <div className="relative">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat: string) => (
          <Badge
            key={cat}
            variant={selected === cat ? 'default' : 'outline'}
            className={cn(
              "px-4 py-1.5 cursor-pointer transition-all active:scale-95 text-[10px] font-bold rounded-sm border-border uppercase tracking-wider",
              selected === cat ? "bg-primary text-primary-foreground border-primary shadow-green-sm" : "bg-background text-muted-foreground hover:border-primary hover:text-primary"
            )}
            onClick={() => onSelect(cat === selected ? null : cat)}
          >
            {cat}
          </Badge>
        ))}
      </div>
    </div>
  );
}
