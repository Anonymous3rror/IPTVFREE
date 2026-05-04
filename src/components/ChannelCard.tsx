import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { Channel } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ChannelCardProps {
  channel: Channel;
}

export function ChannelCard({ channel }: ChannelCardProps) {
  const watchUrl = `/watch/${channel.categoryType || (channel.isMovie ? 'movie' : 'live')}/${channel.id}`;
  
  return (
    <Link to={watchUrl} state={{ channel }}>
      <div className="bg-background border border-border rounded-md p-4 shadow-sm hover:shadow-green-sm transition-all duration-300 hover:-translate-y-1 group h-full flex flex-col">
        <div className="aspect-video bg-muted rounded-sm mb-4 flex items-center justify-center text-foreground font-bold relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
          {channel.logo ? (
            <img
              src={channel.logo}
              alt={channel.name}
              className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-500 opacity-80 group-hover:opacity-100"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://placehold.co/600x400/151515/666666?text=${encodeURIComponent(channel.name)}`;
              }}
            />
          ) : (
            <span className="z-10 text-lg tracking-widest uppercase text-center px-4 leading-tight">{channel.name}</span>
          )}
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-primary/20 backdrop-blur-sm p-4 rounded-full">
              <Play className="h-8 w-8 text-white fill-current" />
            </div>
          </div>

          <span className={cn(
            "absolute top-2 right-2 px-2 py-0.5 text-[8px] uppercase font-bold rounded tracking-tighter",
            channel.isMovie ? "bg-gray-600" : "bg-red-600 animate-pulse"
          )}>
            {channel.isMovie ? 'MOVIE' : 'LIVE'}
          </span>
        </div>
        
        <div className="flex-1">
          <h3 className="font-display font-bold text-sm mb-1 line-clamp-1 group-hover:text-primary transition-colors">
            {channel.name}
          </h3>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider line-clamp-1">
            {channel.group || (channel.isMovie ? 'Cinema Collection' : 'International News')}
          </p>
        </div>
      </div>
    </Link>
  );
}
