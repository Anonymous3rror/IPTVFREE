import { Channel } from '../types';

export function deduplicateChannels(channels: Channel[]): Channel[] {
  const uniqueChannels = new Map<string, Channel>();
  channels.forEach(ch => {
    if (!uniqueChannels.has(ch.id)) {
      uniqueChannels.set(ch.id, ch);
    }
  });
  return Array.from(uniqueChannels.values());
}

export function parseM3U(content: string, isMovie: boolean = false): Channel[] {
  const lines = content.split(/\r?\n/);
  const channels: Channel[] = [];
  let currentChannel: Partial<Channel> = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (line.startsWith('#EXTINF:')) {
      // Parse metadata
      // Extract name (everything after the last comma)
      const nameMatch = line.match(/,(.*)$/);
      // More robust regex for attributes (handles spaces and variations)
      const groupMatch = line.match(/group-title="([^"]*)"/i) || line.match(/group-title=([^ ,]*)/i);
      const logoMatch = line.match(/tvg-logo="([^"]*)"/i) || line.match(/tvg-logo=([^ ,]*)/i);

      currentChannel = {
        name: nameMatch ? nameMatch[1].trim() : 'Unknown Network',
        group: groupMatch ? (groupMatch[1] ? groupMatch[1].trim() : (isMovie ? 'Movies' : 'General')) : (isMovie ? 'Movies' : 'General'),
        logo: logoMatch ? (logoMatch[1] ? logoMatch[1].trim() : '') : '',
        isMovie,
      };
    } else if (line.startsWith('http') || line.startsWith('rtmp') || line.startsWith('rtsp')) {
      // URL found
      // If we don't have a name yet, provide a fallback
      if (!currentChannel.name) {
        currentChannel = {
          name: `Channel ${channels.length + 1}`,
          group: isMovie ? 'Movies' : 'General',
          logo: '',
          isMovie
        };
      }
      
      currentChannel.url = line;
      // Generate a stable ID
      // Include group in ID base to differentiate channels with same name/url but different groups if they exist
      const idBase = `${currentChannel.name}-${currentChannel.url}-${currentChannel.group}`;
      currentChannel.id = Array.from(new TextEncoder().encode(idBase))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
        .slice(0, 16);
      
      channels.push(currentChannel as Channel);
      currentChannel = {};
    }
  }

  // Deduplicate before returning
  return deduplicateChannels(channels);
}
