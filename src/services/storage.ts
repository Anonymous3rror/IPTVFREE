import { AppSettings, AuthSession, HistoryItem, Channel, User } from '../types';

const SETTINGS_KEY = 'bdix_settings';
const SESSION_KEY = 'bdix_session';

// @ts-ignore
const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || '';

const DEFAULT_ADMIN_USER: User = {
  id: 'default-admin',
  username: 'admin',
  password: 'admin',
  role: 'admin',
  createdAt: Date.now()
};

const DEFAULT_SETTINGS: AppSettings = {
  repositories: [
    {
      id: 'tv-resources',
      title: 'Live TV Resources',
      description: 'Standard M3U playlist URLs for TV channels.',
      type: 'simple',
      categoryType: 'tv',
      items: ['https://iptv-org.github.io/iptv/index.m3u'],
      iconType: 'tv'
    },
    {
      id: 'movie-collections',
      title: 'Cinema Collections',
      description: 'Playlist URLs specifically containing on-demand movies.',
      type: 'simple',
      categoryType: 'movie',
      items: [],
      iconType: 'film'
    },
    {
      id: 'adult-zone',
      title: 'Adult Zone Repositories',
      description: 'Categorized adult content playlists.',
      type: 'named',
      categoryType: 'adult',
      items: [],
      iconType: 'adult'
    },
    {
      id: 'alternative-streams',
      title: 'Alternative Streams',
      description: "Generic playlists for the 'Others' category.",
      type: 'named',
      categoryType: 'others',
      items: [],
      iconType: 'other'
    }
  ],
  adminPassword: 'admin',
  users: [DEFAULT_ADMIN_USER],
};

export const storage = {
  getSettings: async (): Promise<AppSettings> => {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/settings`);
        if (res.ok) return await res.json();
      } catch (e) {
        console.warn('API Mode failed, falling back to local mode', e);
      }
    }
    const data = localStorage.getItem(SETTINGS_KEY);
    let settings = data ? JSON.parse(data) : DEFAULT_SETTINGS;
    
    // Migration logic
    if (!settings.repositories && (settings.tvPlaylistUrls || settings.moviePlaylistUrls)) {
      const migratedRepos: any[] = [
        {
          id: 'tv-resources',
          title: 'Live TV Resources',
          description: 'Standard M3U playlist URLs for TV channels.',
          type: 'simple',
          categoryType: 'tv',
          items: settings.tvPlaylistUrls || [],
          iconType: 'tv'
        },
        {
          id: 'movie-collections',
          title: 'Cinema Collections',
          description: 'Playlist URLs specifically containing on-demand movies.',
          type: 'simple',
          categoryType: 'movie',
          items: settings.moviePlaylistUrls || [],
          iconType: 'film'
        },
        {
          id: 'adult-zone',
          title: 'Adult Zone Repositories',
          description: 'Categorized adult content playlists.',
          type: 'named',
          categoryType: 'adult',
          items: settings.adultPlaylists || [],
          iconType: 'adult'
        },
        {
          id: 'alternative-streams',
          title: 'Alternative Streams',
          description: "Generic playlists for the 'Others' category.",
          type: 'named',
          categoryType: 'others',
          items: settings.othersPlaylists || [],
          iconType: 'other'
        }
      ];
      settings = { ...settings, repositories: migratedRepos };
      // Delete old fields
      delete settings.tvPlaylistUrls;
      delete settings.moviePlaylistUrls;
      delete settings.adultPlaylists;
      delete settings.othersPlaylists;
    }

    // Default user ensure
    if (!settings.users || settings.users.length === 0) {
      settings.users = [DEFAULT_ADMIN_USER];
    }

    // Save migrated settings if they were changed
    if (!data || JSON.stringify(settings) !== data) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    }

    return { ...DEFAULT_SETTINGS, ...settings };
  },

  saveSettings: async (settings: AppSettings) => {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/settings`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(settings)
        });
        if (res.ok) return;
      } catch (e) {
        console.warn('API save failed, using local fallback', e);
      }
    }
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },

  getSession: (): AuthSession | null => {
    const data = localStorage.getItem(SESSION_KEY);
    if (!data) return null;
    const session: AuthSession = JSON.parse(data);
    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  },

  setSession: async (password: string, username?: string): Promise<boolean> => {
    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password, username })
        });
        if (res.ok) {
          const session = await res.json();
          localStorage.setItem(SESSION_KEY, JSON.stringify(session));
          return true;
        }
      } catch (e) {
        console.warn('API login failed, falling back to local', e);
      }
    }

    const settings = await storage.getSettings();
    
    // Check multi-user login
    if (username) {
      const user = settings.users.find(u => u.username === username && u.password === password);
      if (user) {
        const session: AuthSession = {
          token: Math.random().toString(36).substring(2),
          expiresAt: Date.now() + 8 * 60 * 60 * 1000,
          username: user.username,
          role: user.role
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return true;
      }
    }

    // Legacy support for single password (maps to admin)
    if (password === settings.adminPassword) {
      const session: AuthSession = {
        token: Math.random().toString(36).substring(2),
        expiresAt: Date.now() + 8 * 60 * 60 * 1000,
        username: 'admin',
        role: 'admin'
      };
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return true;
    }
    return false;
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },
  
  getHistory: (): HistoryItem[] => {
    const data = localStorage.getItem('bdix_history');
    return data ? JSON.parse(data) : [];
  },

  addToHistory: (channel: Channel) => {
    const history = storage.getHistory();
    const newItem: HistoryItem = { ...channel, viewedAt: Date.now() };
    
    // Remove if already exists (to move to front)
    const filtered = history.filter(item => item.id !== channel.id);
    const newHistory = [newItem, ...filtered].slice(0, 10);
    
    localStorage.setItem('bdix_history', JSON.stringify(newHistory));
  },

  clearHistory: () => {
    localStorage.removeItem('bdix_history');
  }
};

