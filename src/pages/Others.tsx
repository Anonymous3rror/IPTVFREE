import { useState, useEffect } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { storage } from '@/services/storage';
import { PlaylistViewer } from './AdultZone';

export default function Others() {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    storage.getSettings().then(setSettings);
  }, []);

  if (!settings) return null;
  
  const otherRepos = settings.repositories.filter((r: any) => r.categoryType === 'others');
  const allPlaylists = otherRepos.flatMap((r: any) => 
    r.type === 'named' ? r.items : r.items.map((url: string) => ({ name: 'Channel', url }))
  );

  return (
    <PlaylistViewer 
      title="Alternative Playlists" 
      playlists={allPlaylists} 
      type="others" 
      icon={<MoreHorizontal className="h-6 w-6" />}
    />
  );
}
