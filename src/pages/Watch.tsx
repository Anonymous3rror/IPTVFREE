import { useState, useEffect, useMemo } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storage } from '@/services/storage';
import { parseM3U, deduplicateChannels } from '@/lib/m3u-parser';
import { fetchWithFallback } from '@/lib/fetch-utils';
import { VideoPlayer } from '@/components/VideoPlayer';
import { ChannelGrid } from '@/components/ChannelGrid';
import { Tv, Film, Info, Calendar, Share2, Heart, MessageSquare, ArrowLeft, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export default function Watch() {
  const { type, id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const channel = location.state?.channel;
  const [searchQuery, setSearchQuery] = useState('');
  const [session, setSession] = useState<any>(null);
  
  useEffect(() => {
    setSession(storage.getSession());
    if (channel) {
      storage.addToHistory(channel);
    }
  }, [channel]);

  // Security check for adult content
  useEffect(() => {
    if (type === 'adult' && !storage.getSession()) {
      navigate('/adult-zone');
    }
  }, [type, navigate]);

  // Fetch all channels of the same type for searching
  const { data: allOfThisType, isLoading: isLoadingAll } = useQuery({
    queryKey: ['all-channels-of-type', type],
    queryFn: async () => {
      const settings = await storage.getSettings();
      let targetCategory: any = type;
      if (type === 'live') targetCategory = 'tv';
      
      const repos = settings.repositories.filter(r => r.categoryType === targetCategory);
      const urls = repos.flatMap(r => r.items);
      
      const all = await Promise.all(urls.map(async u => {
        try {
          const r = await fetchWithFallback(u);
          return parseM3U(await r.text(), type === 'movie');
        } catch { return []; }
      }));
      
      return deduplicateChannels(all.flat());
    },
    staleTime: 1000 * 60 * 10, // Cache for 10 minutes
  });

  const filteredSearch = useMemo(() => {
    if (!searchQuery.trim() || !allOfThisType) return [];
    const query = searchQuery.toLowerCase().trim();
    return allOfThisType.filter(c => 
      c.id !== id && 
      (c.name.toLowerCase().includes(query) || (c.group && c.group.toLowerCase().includes(query)))
    ).slice(0, 10);
  }, [searchQuery, allOfThisType, id]);

  const { data: moreChannels } = useQuery({
    queryKey: ['more-channels', type, channel?.group, id],
    queryFn: async () => {
      const settings = await storage.getSettings();
      // Use repositories matching the current category
      let targetCategory: any = type;
      if (type === 'live') targetCategory = 'tv';
      
      const repos = settings.repositories.filter(r => r.categoryType === targetCategory);
      const urls = repos.flatMap(r => r.items);
      
      const all = await Promise.all(urls.map(async u => {
        try {
          const r = await fetchWithFallback(u);
          return parseM3U(await r.text(), type === 'movie');
        } catch { return []; }
      }));
      
      const flat = deduplicateChannels(all.flat());
      // Filter related: same group, excluding current channel
      const related = flat.filter(c => c.id !== id);
      const sameGroup = related.filter(c => c.group === channel?.group);
      
      // Take up to 10. If same group is less than 10, fill with others from the same category
      const result = [...sameGroup, ...related.filter(c => c.group !== channel?.group)].slice(0, 10);
      return result;
    }
  });

  if (!channel) {
    return (
      <div className="container py-32 text-center">
        <h1 className="text-2xl font-bold mb-4">Channel not found</h1>
        <Button onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <div className="bg-muted/50 border-b border-border py-8 md:py-12">
        <div className="container px-4 md:px-8 mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <div className="bg-black rounded-lg overflow-hidden shadow-green-sm">
                <VideoPlayer url={channel.url} title={channel.name} poster={channel.logo} />
              </div>
              
              <div className="mt-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-3 font-display uppercase tracking-tight">{channel.name}</h1>
                    <div className="flex items-center space-x-4 text-sm font-medium">
                      <span className="flex items-center gap-1.5 text-muted-foreground"><Tv className="h-4 w-4" /> {channel.group}</span>
                      <span className="flex items-center gap-1.5 tracking-widest uppercase font-bold text-[10px] bg-primary text-white px-2.5 py-1 rounded-sm shadow-green-sm">HD Stream</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="icon" className="rounded-md border-border"><Share2 className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="rounded-md border-border"><Heart className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="rounded-md border-border"><MessageSquare className="h-4 w-4" /></Button>
                  </div>
                </div>

                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-12 text-sm">
                  <div className="space-y-4">
                    <h4 className="font-bold flex items-center gap-3 font-display"><span className="w-1.5 h-6 bg-primary rounded-full"></span> Stream Info</h4>
                    <p className="text-muted-foreground leading-relaxed font-sans">
                      Streaming from high-speed reliable servers. Automatic quality switching enabled. Supports multiple protocols including HLS and HTTP streams.
                    </p>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-bold flex items-center gap-3 font-display"><span className="w-1.5 h-6 bg-primary rounded-full"></span> Broadcast</h4>
                    <p className="text-muted-foreground leading-relaxed font-sans">
                      Check your local listings for regular programmed content. Live streams are subject to source availability.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <aside className="space-y-6 lg:sticky lg:top-24">
              <div className="bg-background border border-border p-8 rounded-md shadow-sm">
                <div className="flex items-center space-x-3 mb-8">
                  <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center text-primary">
                    {type === 'live' ? <Tv className="w-5 h-5" /> : <Film className="w-5 h-5" />}
                  </div>
                  <h3 className="font-display font-bold text-lg uppercase tracking-tight">Status Board</h3>
                </div>
                <div className="space-y-2">
                  <DetailItem label="Status" value="Live Now" color="text-primary" />
                  <DetailItem label="Bitrate" value="Adaptive" />
                  <DetailItem label="Region" value="Global" />
                  <DetailItem label="Latency" value="Low" />
                </div>
              </div>

              <div className="bg-primary/5 border border-primary/10 p-8 rounded-md">
                <h3 className="font-display font-bold mb-3 uppercase text-xs tracking-widest text-primary">Technical Log</h3>
                <p className="text-xs text-muted-foreground leading-relaxed font-sans">
                  Connectivity established. Buffer size optimized. Ready for seamless playback.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <div className="container px-4 md:px-8 mx-auto py-16">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight">
              {searchQuery.trim() ? `Search Results for "${searchQuery}"` : `Related ${type === 'live' ? 'Channels' : 'Movies'}`}
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              {searchQuery.trim() 
                ? `Found ${filteredSearch.length} results` 
                : `Suggested content based on ${channel.group}`}
            </p>
          </div>

          <div className="relative group w-full md:w-80">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 transition-colors group-focus-within:text-primary" />
            <input 
              type="text" 
              placeholder="Search other channels..." 
              className={cn(
                "w-full pl-10 pr-10 py-2.5 text-sm border rounded-xl bg-background",
                "border-border transition-all duration-300",
                "focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary",
                "placeholder:text-muted-foreground/60"
              )}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {searchQuery.trim() ? (
          filteredSearch.length > 0 ? (
            <ChannelGrid 
              channels={filteredSearch} 
              itemsPerPage={10} 
              hidePagination 
              hideSearch 
            />
          ) : (
            <div className="py-20 text-center border-2 border-dashed border-border rounded-2xl bg-muted/20">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-muted mb-4">
                <Search className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold">No channels found</h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto mt-2">
                We couldn't find any channels matching "{searchQuery}" in the 
                {type === 'live' ? ' Live TV' : ' Movies'} category.
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-6 rounded-lg"
                onClick={() => setSearchQuery('')}
              >
                Clear Search
              </Button>
            </div>
          )
        ) : (
          <ChannelGrid 
            channels={moreChannels || []} 
            itemsPerPage={10} 
            hidePagination 
            hideSearch 
          />
        )}
      </div>
    </div>
  );
}

function DetailItem({ label, value, color }: any) {
  return (
    <div className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
      <span className="text-muted-foreground font-medium">{label}</span>
      <span className={cn("font-bold", color)}>{value}</span>
    </div>
  );
}
