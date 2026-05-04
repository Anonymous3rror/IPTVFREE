export interface Channel {
  id: string;
  name: string;
  url: string;
  logo: string;
  group: string;
  m3uRaw?: string;
  isMovie?: boolean;
  categoryType?: 'tv' | 'movie' | 'adult' | 'others';
}

export interface Playlist {
  id: string;
  name: string;
  url: string;
  type: 'tv' | 'movie' | 'adult' | 'others';
}

export interface ContentRepository {
  id: string;
  title: string;
  description: string;
  type: 'simple' | 'named';
  categoryType: 'tv' | 'movie' | 'adult' | 'others';
  items: any[]; // string[] or { name: string; url: string }[]
  iconType?: 'tv' | 'film' | 'adult' | 'other';
}

export interface User {
  id: string;
  username: string;
  password: string;
  role: 'admin' | 'user';
  createdAt: number;
}

export interface AppSettings {
  repositories: ContentRepository[];
  adminPassword: string;
  users: User[];
  // Legacy fields for migration
  tvPlaylistUrls?: string[];
  moviePlaylistUrls?: string[];
  adultPlaylists?: { name: string; url: string }[];
  othersPlaylists?: { name: string; url: string }[];
}

export interface HistoryItem extends Channel {
  viewedAt: number;
}

export interface AuthSession {
  token: string;
  expiresAt: number;
  username?: string;
  role?: string;
}
