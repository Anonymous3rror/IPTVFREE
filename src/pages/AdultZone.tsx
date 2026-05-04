import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { storage } from '@/services/storage';
import { AppSettings } from '@/types';
import { parseM3U } from '@/lib/m3u-parser';
import { fetchWithFallback } from '@/lib/fetch-utils';
import { ChannelGrid } from '@/components/ChannelGrid';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export default function AdultZone() {
  const [unlocked, setUnlocked] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    storage.getSettings().then(setSettings);
    // Check if session exists
    const session = storage.getSession();
    if (session) {
      setUnlocked(true);
    }
  }, []);

  const handleUnlock = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }
    
    const success = await storage.setSession(password, username);
    if (success) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Invalid username or password');
    }
  };

  const handleLogout = () => {
    storage.logout();
    setUnlocked(false);
  };

  if (!unlocked) {
    return (
      <div className="container px-4 md:px-8 mx-auto py-24 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] pointer-events-none"></div>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full max-w-sm"
        >
          <div className="p-8 bg-card border border-border shadow-2xl rounded-[2.5rem] relative overflow-hidden backdrop-blur-sm">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500/0 via-red-500 to-red-500/0"></div>
             
             <div className="flex justify-center mb-8">
                <div className="p-5 bg-red-500/10 rounded-3xl text-red-500 ring-1 ring-red-500/20 shadow-lg shadow-red-500/5">
                  <ShieldAlert className="h-12 w-12" />
                </div>
             </div>

             <div className="text-center mb-10">
                <h1 className="font-display text-3xl font-black mb-2 tracking-tight uppercase">Adult <span className="text-red-500">Zone</span></h1>
                <p className="text-muted-foreground text-[10px] uppercase font-bold tracking-[0.2em] opacity-60">Restricted Access Authorization</p>
             </div>
            
            <div className="space-y-5 text-left">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Terminal Handle</label>
                <Input 
                  placeholder="USERNAME" 
                  className="h-12 rounded-2xl bg-muted/50 border-border focus:ring-red-500/20 focus:border-red-500/50 text-xs tracking-widest font-bold text-center"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Access Cipher</label>
                <Input 
                  type="password" 
                  placeholder="PASSWORD" 
                  className="h-12 rounded-2xl bg-muted/50 border-border focus:ring-red-500/20 focus:border-red-500/50 text-xs tracking-widest font-bold text-center"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
                />
              </div>
            </div>
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }} 
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold py-2 px-3 rounded-xl mt-4 text-center uppercase tracking-widest"
              >
                {error}
              </motion.div>
            )}
            
            <Button onClick={handleUnlock} size="lg" className="w-full rounded-2xl font-black h-14 mt-8 bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-600/20 transition-all active:scale-95 uppercase tracking-widest text-xs">
              De-encrypt & Enter
            </Button>
            
            <div className="mt-8 pt-6 border-t border-border/50 text-center">
              <p className="text-[9px] text-muted-foreground/40 font-bold uppercase tracking-widest">
                Factory Defaults: admin / admin
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!settings) return null;

  const adultRepos = settings.repositories.filter((r: any) => r.categoryType === 'adult');
  const allPlaylists = adultRepos.flatMap((r: any) => 
    r.type === 'named' ? r.items : r.items.map((url: string) => ({ name: 'Channel', url }))
  );

  return (
    <div className="relative">
      <PlaylistViewer 
        title="Adult Content Zone" 
        playlists={allPlaylists} 
        type="adult" 
        icon={<ShieldAlert className="h-6 w-6" />}
      />
      <div className="fixed bottom-6 right-6 z-50">
        <Button 
          variant="destructive" 
          size="sm" 
          onClick={handleLogout}
          className="rounded-full h-12 px-6 shadow-xl font-bold uppercase text-[10px] tracking-widest gap-2 bg-red-600/90 backdrop-blur-sm"
        >
          Logout Adult Zone
        </Button>
      </div>
    </div>
  );
}

export function PlaylistViewer({ title, playlists, type, icon }: any) {
  const [activePlaylistId, setActivePlaylistId] = useState(playlists?.[0]?.url || null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    if (!activePlaylistId && playlists?.[0]?.url) {
      setActivePlaylistId(playlists[0].url);
    }
  }, [playlists]);

  const { data: channels, isLoading } = useQuery({
    queryKey: ['playlist', type, activePlaylistId],
    enabled: !!activePlaylistId,
      queryFn: async () => {
        try {
          const res = await fetchWithFallback(activePlaylistId);
          const rawChannels = parseM3U(await res.text());
          return rawChannels.map(c => ({ ...c, categoryType: type as any }));
        } catch { return []; }
      }
  });

  const categories = Array.from(new Set(channels?.map(c => c.group) || [])).sort();

  return (
    <div className="container px-4 md:px-8 mx-auto py-12">
      <div className="mb-12">
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            {icon}
          </div>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight">{title}</h1>
        </div>
      </div>

      {playlists.length === 0 ? (
        <div className="text-center py-20 bg-muted/30 rounded-3xl border border-dashed border-border">
          <p className="text-muted-foreground font-medium">No playlists configured in Admin Dashboard</p>
        </div>
      ) : (
        <Tabs value={activePlaylistId} onValueChange={(v) => { setActivePlaylistId(v); setSelectedCategory(null); }}>
          <TabsList className="bg-muted p-1 rounded-xl h-12 w-full overflow-x-auto justify-start mb-8">
            {playlists.map((pl: any) => (
              <TabsTrigger key={pl.url} value={pl.url} className="rounded-lg font-bold min-w-fit px-6">
                {pl.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="space-y-8">
             <div className="flex flex-wrap gap-2">
                {categories.map((cat: string) => (
                  <Badge
                    key={cat}
                    variant={selectedCategory === cat ? 'default' : 'outline'}
                    className="px-4 py-2 cursor-pointer transition-all hover:scale-105 active:scale-95 text-xs font-bold rounded-lg border-border"
                    onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                  >
                    {cat}
                  </Badge>
                ))}
              </div>

              {isLoading ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                </div>
              ) : selectedCategory ? (
                <ChannelGrid channels={channels?.filter(c => c.group === selectedCategory) || []} />
              ) : (
                <ChannelGrid channels={channels || []} />
              )}
          </div>
        </Tabs>
      )}
    </div>
  );
}
